/**
 * The partner app's seed data and order logic must follow the cross-app contract
 * (src/contract — generated from shared/contract, see docs/ORDER_FLOW.md).
 */
import {
  CUSTOMER_ORDERS,
  ORDER_STATUSES,
  PARTNER_ORDERS,
  WORK_PROGRESS,
  WORK_STATUSES,
  findFixture,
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
  isActiveOrder,
  orderExtras,
  orderStepIndex,
  orderValue,
  stitchingOf,
} from '../src/utils/orders';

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
        if (o) expect(t.amount).toBe(earningOf(o));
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
