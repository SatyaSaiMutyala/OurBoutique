/**
 * The partner app's seed data and order logic must follow the cross-app contract
 * (src/contract — generated from shared/contract, see docs/ORDER_FLOW.md).
 */
import {
  CUSTOMER_ORDERS,
  ORDER_STATUSES,
  PARTNER_ORDERS,
  WORK_PROGRESS,
  MEASUREMENT_FIELDS,
  WORK_STATUSES,
  findFixture,
  hasMeasurements,
  isCompleteMeasurement,
  isValidVisitCode,
  nextStatus,
  quoteOrder,
  visitCodeFor,
  type OrderEvent,
  type OrderStatus,
} from '../src/contract';
import { seedTransactions } from '../src/data/money';
import { seedOrders } from '../src/data/orders';
import type { VendorOrder } from '../src/types/models';
import {
  WORK_STAGES,
  boardColumnOf,
  commissionOf,
  customerPaysOf,
  earningOf,
  walletCreditOf,
  isActiveOrder,
  orderExtras,
  orderStepIndex,
  orderValue,
  stitchingOf,
} from '../src/utils/orders';
import { measurementError, sanitizeInches, stepInches, type MeasurementDraft } from '../src/utils/measurements';

const order = (id: string): VendorOrder => {
  const found = seedOrders.find(o => o.id === id);
  if (!found) throw new Error(`No seed order ${id}`);
  return found;
};

describe('seed orders equal the contract fixtures', () => {
  it('has exactly the PARTNER_ORDERS (ids, customers, statuses)', () => {
    const seed = Object.fromEntries(seedOrders.map(o => [o.id, { customer: o.customer.name, status: o.stage }]));
    expect(seed).toEqual(PARTNER_ORDERS);
    expect(new Set(seedOrders.map(o => o.id)).size).toBe(seedOrders.length);
  });

  it('MB1024 has the same identity as the customer apps', () => {
    const fixture = findFixture('MB1024');
    const mb1024 = order('MB1024');
    expect(fixture).toBeDefined();
    expect(mb1024.customer.name).toBe(fixture?.customer);
    expect(mb1024.title).toBe(fixture?.title);
    expect(mb1024.items.map(({ name, person, price }) => ({ name, person, price }))).toEqual(fixture?.items);
    expect(mb1024.speed === 'fastrack').toBe(fixture?.fastrack);
    expect({ date: mb1024.visit.date, time: mb1024.visit.time, code: mb1024.visit.code }).toEqual(fixture?.visit);
  });

  it('every visit code is TV + the order number', () => {
    seedOrders.forEach(o => {
      expect(o.visit.code).toBe(visitCodeFor(o.id));
      expect(isValidVisitCode(o.id, o.visit.code.replace(/^TV/, ''))).toBe(true);
    });
  });

  it('order ids never collide with customer-only fixture ids', () => {
    const customerOnly = CUSTOMER_ORDERS.filter(o => o.id !== 'MB1024').map(o => o.id);
    const partnerIds = [
      ...seedOrders.map(o => o.id),
      ...seedTransactions.filter(t => t.kind === 'earning').map(t => t.title.match(/#(MB\d+)/)?.[1]),
    ];
    partnerIds.forEach(id => expect(customerOnly).not.toContain(id));
  });
});

describe('pricing through the contract', () => {
  it('order value, commission and earning equal the contract quote', () => {
    seedOrders.forEach(o => {
      const quote = quoteOrder({ stitching: stitchingOf(o), fastrack: o.speed === 'fastrack' });
      expect(orderValue(o)).toBe(quote.orderValue);
      expect(commissionOf(o)).toBe(quote.commission);
      expect(earningOf(o)).toBe(quote.partnerEarning);
      expect(customerPaysOf(o)).toBe(quote.customerTotal);
      expect(stitchingOf(o) + orderExtras(o).reduce((s, e) => s + e.amount, 0)).toBe(quote.orderValue);
    });
  });

  it.each([
    ['MB1024', 1275],
    ['MB1019', 1530],
    ['MB1011', 1700],
  ])('%s earns ₹%i (design numbers)', (id, earning) => {
    expect(earningOf(order(id))).toBe(earning);
  });

  it('MB1024: Blouse × 2 → value ₹1,500, customer pays ₹1,500, extras = home visit only', () => {
    const mb1024 = order('MB1024');
    expect(orderValue(mb1024)).toBe(1500);
    expect(customerPaysOf(mb1024)).toBe(1500);
    expect(orderExtras(mb1024)).toEqual([{ label: 'Home visit', amount: 100 }]);
  });

  it('fastrack orders get the fastrack fee from the quote', () => {
    expect(orderExtras(order('MB1032'))).toEqual([
      { label: 'Home visit', amount: 100 },
      { label: 'Fastrack (24 hrs)', amount: 300 },
    ]);
  });

  it('seed earnings in the wallet match the orders they belong to', () => {
    seedTransactions
      .filter(t => t.kind === 'earning')
      .forEach(t => {
        const id = t.title.match(/#(MB\d+)/)?.[1];
        const o = seedOrders.find(s => s.id === id);
        if (o) expect(t.amount).toBe(walletCreditOf(o));
      });
  });
});

describe('lifecycle through the contract', () => {
  it('work stages use the contract order and progress', () => {
    expect(WORK_STAGES.map(w => w.key)).toEqual([...WORK_STATUSES]);
    WORK_STAGES.forEach(w => expect(w.progress).toBe(WORK_PROGRESS[w.key].progress));
  });

  it.each<[OrderStatus, OrderEvent]>([
    ['accepted', { type: 'customerPay' }], // can't mark paid before measurements
    ['request', { type: 'partnerSubmitMeasurements' }], // must accept first
    ['awaitingPayment', { type: 'partnerSetWorkStatus', status: 'cutting' }], // no stitching before payment
    ['stitching', { type: 'partnerHandover' }], // only when ready
    ['ready', { type: 'customerConfirmDelivery' }], // only after handover
    ['cancelled', { type: 'partnerAccept' }],
    ['rejected', { type: 'partnerAccept' }],
  ])('rejects %s + %o', (status, event) => {
    expect(nextStatus(status, event)).toBeNull();
  });

  it('walks the happy path', () => {
    const events: OrderEvent[] = [
      { type: 'partnerAccept' },
      { type: 'partnerSubmitMeasurements' },
      { type: 'customerPay' },
      { type: 'partnerSetWorkStatus', status: 'cutting' },
      { type: 'partnerSetWorkStatus', status: 'ready' },
      { type: 'partnerHandover' },
      { type: 'customerConfirmDelivery' },
    ];
    const end = events.reduce<OrderStatus | null>((s, e) => (s ? nextStatus(s, e) : null), 'request');
    expect(end).toBe('delivered');
  });

  it('cancelled orders are closed: no stepper step, no board column, not active', () => {
    expect(orderStepIndex('cancelled')).toBe(-1);
    expect(boardColumnOf('cancelled')).toBeUndefined();
    expect(isActiveOrder({ ...order('MB1024'), stage: 'cancelled' })).toBe(false);
    ORDER_STATUSES.forEach(s => expect(typeof orderStepIndex(s)).toBe('number'));
  });
});

describe('measurements are taken by the tailor at the visit', () => {
  it('requests (MB1024, MB1035) and accepted orders have none', () => {
    expect(order('MB1024').measurements).toBeUndefined();
    expect(order('MB1035').measurements).toBeUndefined();
    seedOrders.filter(o => !hasMeasurements(o.stage)).forEach(o => expect(o.measurements).toBeUndefined());
  });

  it('every order past the visit has all 8 fields for each item person', () => {
    const measured = seedOrders.filter(o => hasMeasurements(o.stage));
    expect(measured.length).toBeGreaterThan(0);
    measured.forEach(o => {
      expect(o.measurements).toBeDefined();
      expect(o.measurements?.takenOn).toBeTruthy();
      expect(o.measurements?.people.map(p => p.person)).toEqual(o.items.map(i => i.person));
      o.measurements?.people.forEach(p => {
        expect(p.values).toHaveLength(MEASUREMENT_FIELDS.length);
        expect(isCompleteMeasurement(p)).toBe(true);
      });
    });
  });

  it('typed values keep digits and one decimal point', () => {
    expect(sanitizeInches('36.5')).toBe('36.5');
    expect(sanitizeInches('3a6,5.2')).toBe('36.52');
    expect(sanitizeInches('123456')).toBe('12345');
  });

  it('−/+ moves by 0.5 within 1–80 and starts from a typical size', () => {
    expect(stepInches('', 1, 0)).toBe('34');
    expect(stepInches('36', 1, 0)).toBe('36.5');
    expect(stepInches('36.3', -1, 0)).toBe('36');
    expect(stepInches('80', 1, 0)).toBe('80');
    expect(stepInches('1', -1, 0)).toBe('1');
  });

  it('reports the first incomplete person', () => {
    const full = ['36', '30', '38', '14', '10', '16', '14', '6'];
    const ok: MeasurementDraft = { person: 'Priya', values: full };
    expect(measurementError([ok])).toBeNull();
    expect(measurementError([ok, { person: 'Amma', values: full.map((v, i) => (i < 6 ? v : '')) }])).toBe(
      'Fill all 8 measurements for Amma · 2 left',
    );
    expect(measurementError([{ person: '', values: full }])).toBe('Enter the name of person 1');
    expect(measurementError([{ person: 'Priya', values: ['0', ...full.slice(1)] }])).toBe('Priya: Bust / Chest must be 1–80 in');
  });
});
