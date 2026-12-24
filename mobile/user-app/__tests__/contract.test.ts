/**
 * The app's seed data and booking maths must match the shared order contract
 * (shared/contract → src/contract), so the customer web, this app and the partner app agree.
 */
import {
  canCustomerCancel,
  CUSTOMER_MEASUREMENTS,
  CUSTOMER_ORDERS,
  CUSTOMER_SNAPSHOT,
  hasMeasurements,
  MEASUREMENT_FIELDS,
  measurementRows,
  profileMeasurements,
  fixtureStitching,
  NEXT_ORDER_NUMBER,
  nextStatus,
  ORDER_STATUSES,
  quoteOrder,
  toCustomerStage,
  visitCodeFor,
} from '../src/contract';
import { seedOrders } from '../src/data/orders';
import { findBoutique } from '../src/data/boutiques';
import { buildBookingOrder, createBookingDraft, summarizeBooking } from '../src/store/bookingDraft';
import { orderTotal, pickSpotlightOrder } from '../src/utils/orders';

describe('seed orders match shared/contract/fixtures.ts', () => {
  it('has exactly the fixture orders, in order', () => {
    expect(seedOrders.map(o => o.id)).toEqual(CUSTOMER_ORDERS.map(f => f.id));
  });

  it.each(CUSTOMER_ORDERS.map(f => [f.id, f] as const))('%s keeps the fixture identity, status and bill', (id, fixture) => {
    const order = seedOrders.find(o => o.id === id)!;
    expect(order.item).toBe(fixture.title);
    expect(order.boutique).toBe(fixture.boutique);
    expect(order.boutiqueId).toBe(fixture.boutiqueId);
    expect(findBoutique(order.boutiqueId)?.name).toBe(fixture.boutique);
    expect(order.visit).toMatchObject(fixture.visit);
    expect(order.visit.code).toBe(visitCodeFor(id));
    expect(order.status).toBe(CUSTOMER_SNAPSHOT[id]);
    const quote = quoteOrder({ stitching: fixtureStitching(fixture), fastrack: fixture.fastrack, itemsLabel: fixture.title });
    expect(order.bill).toEqual(quote.customerLines);
    expect(orderTotal(order)).toBe(quote.customerTotal);
  });

  it('totals are the documented customer amounts (no platform fee)', () => {
    const totals = Object.fromEntries(seedOrders.map(o => [o.id, orderTotal(o)]));
    expect(totals).toEqual({ MB1024: 1500, MB1039: 1500, MB1031: 2000, MB0987: 1100, MB0921: 1800 });
    expect(seedOrders.flatMap(o => o.bill).some(l => /platform fee/i.test(l.label))).toBe(false);
  });

  it('spotlights the payment-due order on Home', () => {
    expect(pickSpotlightOrder(seedOrders)?.id).toBe('MB1039');
  });
});

describe('measurements come from the tailor (shared/contract/measurements.ts)', () => {
  it('seeds every measured order with the contract measurements, and none before the visit', () => {
    for (const order of seedOrders) {
      expect(order.measurements).toEqual(hasMeasurements(order.status) ? CUSTOMER_MEASUREMENTS[order.id] : undefined);
    }
    expect(seedOrders.find(o => o.id === 'MB1031')?.measurements).toBeUndefined();
    expect(seedOrders.filter(o => o.measurements).map(o => o.id)).toEqual(['MB1024', 'MB1039', 'MB0987', 'MB0921']);
  });

  it('builds the profile from the latest visit per person', () => {
    const profile = profileMeasurements(seedOrders);
    expect(profile.map(p => [p.person, p.orderId, p.takenBy])).toEqual([
      ['Priya', 'MB1024', 'Lakshmi Devi'],
      ['Amma', 'MB1024', 'Lakshmi Devi'],
    ]);
    expect(measurementRows(profile[0].values)).toHaveLength(MEASUREMENT_FIELDS.length);
  });
});

describe('booking draft → order', () => {
  it('defaults to the design cart (Blouse × 2 at Sri Vani) quoted by the contract', () => {
    const summary = summarizeBooking(createBookingDraft());
    expect(summary.itemsLabel).toBe('Blouse × 2');
    expect(summary.quote).toEqual(quoteOrder({ stitching: 1400, itemsLabel: 'Blouse × 2' }));
  });

  it('carries every selection into a requested order', () => {
    const draft = {
      ...createBookingDraft('elegant-trends'),
      quantities: { blouse: 2, gown: 1 },
      visitDateId: 'dec-5',
      timeSlotId: '6pm',
      speed: 'fastrack' as const,
    };
    const order = buildBookingOrder(draft, NEXT_ORDER_NUMBER, 'Today')!;
    expect(order).toMatchObject({
      id: 'MB1045',
      status: 'request',
      item: 'Blouse × 2, Gown',
      boutique: 'Elegant Trends',
      boutiqueId: 'elegant-trends',
      fastrack: true,
      visit: { date: 'Fri, 5 Dec', time: '6:00 PM', code: 'TV1045' },
    });
    // Only the customer at booking — the tailor records everyone at the visit.
    expect(order.details).toBe('Priya · Basic Design · As per reference photo');
    expect(order.design).toBe('Basic Design · As per reference photo');
    expect(order.measurements).toBeUndefined();
    expect(order.bill).toEqual(quoteOrder({ stitching: 3200, fastrack: true, itemsLabel: 'Blouse × 2, Gown' }).customerLines);
  });

  it('refuses an empty cart', () => {
    expect(buildBookingOrder({ ...createBookingDraft(), quantities: {} }, NEXT_ORDER_NUMBER, 'Today')).toBeNull();
  });
});

describe('lifecycle (nextStatus)', () => {
  it('follows the documented happy path', () => {
    expect(nextStatus('request', { type: 'partnerAccept' })).toBe('accepted');
    expect(nextStatus('accepted', { type: 'partnerSubmitMeasurements' })).toBe('awaitingPayment');
    expect(nextStatus('awaitingPayment', { type: 'customerPay' })).toBe('fabricCollected');
    expect(nextStatus('ready', { type: 'partnerHandover' })).toBe('outForDelivery');
    expect(nextStatus('outForDelivery', { type: 'customerConfirmDelivery' })).toBe('delivered');
  });

  it('blocks customer actions in the wrong status', () => {
    expect(nextStatus('accepted', { type: 'customerPay' })).toBeNull();
    expect(nextStatus('stitching', { type: 'customerConfirmDelivery' })).toBeNull();
    expect(nextStatus('awaitingPayment', { type: 'customerCancel' })).toBeNull();
    expect(nextStatus('accepted', { type: 'partnerAccept' })).toBeNull();
  });

  it('lets the customer cancel only before the home visit', () => {
    const cancellable = ORDER_STATUSES.filter(canCustomerCancel);
    expect(cancellable).toEqual(['request', 'accepted']);
    expect(toCustomerStage('cancelled')).toBe('cancelled');
    expect(toCustomerStage('rejected')).toBe('cancelled');
  });
});
