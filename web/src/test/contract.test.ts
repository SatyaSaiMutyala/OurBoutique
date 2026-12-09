import { describe, expect, it } from 'vitest';
import {
  canCustomerCancel,
  CUSTOMER_ORDERS,
  CUSTOMER_SNAPSHOT,
  fixtureStitching,
  NEXT_ORDER_NUMBER,
  nextStatus,
  ORDER_STATUSES,
  orderIdFor,
  quoteOrder,
  toCustomerStage,
  visitCodeFor,
  type OrderStatus,
} from '../contract';
import { seedOrders } from '../data/orders';
import { initialState } from '../store/state';
import { orderTotal } from '../utils/orders';

/** The web's sample orders must be the same demo world as the customer app and partner app. */
describe('seed data matches the shared contract', () => {
  it('has exactly the customer fixtures, in order', () => {
    expect(seedOrders.map(o => o.id)).toEqual(CUSTOMER_ORDERS.map(f => f.id));
  });

  it.each(CUSTOMER_ORDERS)('$id has the fixture identity and snapshot status', f => {
    const o = seedOrders.find(s => s.id === f.id)!;
    expect(o.boutiqueId).toBe(f.boutiqueId);
    expect(o.item).toBe(f.title);
    expect(o.people).toBe([...new Set(f.items.map(i => i.person))].join(' · '));
    expect({ date: o.visit.date, time: o.visit.time, code: o.visit.code }).toEqual(f.visit);
    expect(o.visit.code).toBe(visitCodeFor(f.id));
    expect(o.speed).toBe(f.fastrack ? 'fastrack' : 'standard');
    expect(o.status).toBe(CUSTOMER_SNAPSHOT[f.id]);
  });

  it.each(CUSTOMER_ORDERS)('$id total equals the contract quote', f => {
    const o = seedOrders.find(s => s.id === f.id)!;
    const q = quoteOrder({ stitching: fixtureStitching(f), fastrack: f.fastrack, itemsLabel: f.title });
    expect(o.bill).toEqual(q.customerLines);
    expect(orderTotal(o)).toBe(q.customerTotal);
  });

  it('shows the agreed totals', () => {
    const totals = Object.fromEntries(seedOrders.map(o => [o.id, orderTotal(o)]));
    expect(totals).toEqual({ MB1024: 1500, MB1039: 1500, MB1031: 2000, MB0987: 1100, MB0921: 1800 });
  });

  it('numbers new bookings from the contract', () => {
    expect(initialState.nextOrderNumber).toBe(NEXT_ORDER_NUMBER);
    expect(orderIdFor(NEXT_ORDER_NUMBER)).toBe('MB1045');
    expect(visitCodeFor('MB1045')).toBe('TV1045');
  });
});

describe('lifecycle rules the web relies on', () => {
  const allowed = (event: Parameters<typeof nextStatus>[1]) =>
    ORDER_STATUSES.filter(s => nextStatus(s, event) !== null) as OrderStatus[];

  it('pays only when awaiting payment, and payment starts the work', () => {
    expect(allowed({ type: 'customerPay' })).toEqual(['awaitingPayment']);
    expect(nextStatus('awaitingPayment', { type: 'customerPay' })).toBe('fabricCollected');
    expect(toCustomerStage('fabricCollected')).toBe('stitching');
  });

  it('confirms delivery only when out for delivery', () => {
    expect(allowed({ type: 'customerConfirmDelivery' })).toEqual(['outForDelivery']);
    expect(nextStatus('outForDelivery', { type: 'customerConfirmDelivery' })).toBe('delivered');
  });

  it('cancels for free only before measurements', () => {
    expect(allowed({ type: 'customerCancel' })).toEqual(['request', 'accepted']);
    expect(ORDER_STATUSES.filter(canCustomerCancel)).toEqual(['request', 'accepted']);
    expect(nextStatus('accepted', { type: 'customerCancel' })).toBe('cancelled');
  });

  it('a new booking is a request the boutique accepts into a scheduled visit', () => {
    expect(toCustomerStage('request')).toBe('requested');
    expect(nextStatus('request', { type: 'partnerAccept' })).toBe('accepted');
    expect(toCustomerStage('accepted')).toBe('visitScheduled');
    expect(toCustomerStage('rejected')).toBe('cancelled');
  });
});
