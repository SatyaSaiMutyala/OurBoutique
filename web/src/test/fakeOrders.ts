import {
  CUSTOMER_ORDERS,
  NEXT_ORDER_NUMBER,
  canConfirmDelivery,
  canCustomerCancel,
  couponDiscount,
  designLevelsOfItem,
  findCoupon,
  findServiceItem,
  serviceOfItem,
  itemsTitle,
  nextStatus,
  orderIdFor,
  piecePrice,
  quoteOrder,
  type RewardEntryView,
  type ScratchCardView,
  visitCodeFor,
  type BookingRequest,
  type BoutiqueDetail,
  type OrderEvent,
  type OrderStatus,
  type OrderView,
  type PlatformSettings,
} from '../contract';
import { seedOrders } from '../data/orders';
import type { Order } from '../types/models';

/**
 * The tailoring-order part of the fake API (backend/src/modules/orders/customer.routes.ts): same
 * routes, rules and messages. Priya starts with the sample orders, as the seeded database has them.
 */
type Address = { id: string; flat: string | null; line1: string; area: string };
type Me = { id: string; addresses: Address[] };
type Res = { status: number; body: unknown };

const MONTH: Record<string, string> = { Oct: '10', Nov: '11', Dec: '12' };
/** "Wed, 3 Dec · 4:40 PM" / "18 Nov" → an ISO time (2025, India) — only to rebuild the samples. */
function isoOf(label: string | undefined, fallbackTime = '10:00 AM'): string {
  const m = label?.match(/(\d{1,2}) (\w{3})(?:.*?(\d{1,2}):(\d{2}) ([AP]M))?/);
  if (!m) return '2025-12-01T04:30:00.000Z';
  const [, d, mon, h, min, ap] = m;
  const [fh, fm, fap] = fallbackTime.match(/(\d{1,2}):(\d{2}) ([AP]M)/)!.slice(1);
  const hour = (Number(h ?? fh) % 12) + ((ap ?? fap) === 'PM' ? 12 : 0);
  return new Date(`2025-${MONTH[mon!] ?? '12'}-${d!.padStart(2, '0')}T${String(hour).padStart(2, '0')}:${min ?? fm}:00+05:30`).toISOString();
}
const dayIso = (label: string) => isoOf(label).slice(0, 10);

/** One web sample order as the API sends it. */
function sampleView(o: Order): OrderView {
  const f = CUSTOMER_ORDERS.find(x => x.id === o.id)!;
  const stitching = f.items.reduce((s, i) => s + i.price, 0);
  const q = quoteOrder({ stitching, fastrack: f.fastrack });
  const after = (s: OrderStatus) => ['ready', 'outForDelivery', 'delivered'].includes(s);
  return {
    id: o.id,
    status: o.status,
    customer: { id: 'cus-priya', name: 'Priya Sharma', area: 'Jubilee Hills' },
    boutique: { id: o.boutiqueId, name: f.boutique, area: 'Jubilee Hills', ownerName: o.tailor.name, ownerAvatar: o.tailor.avatar, phone: o.tailor.phone, image: null },
    items: f.items.map((i, n) => ({
      id: `${o.id}-${n}`,
      itemId: i.name.toLowerCase().replace(/[^a-z]+/g, '-'),
      serviceId: i.name.toLowerCase().replace(/[^a-z]+/g, '-'),
      name: i.name,
      person: i.person,
      designLevelId: 'basic',
      designName: 'Basic Design',
      designKind: 'included',
      price: i.price,
      itemPrice: i.price,
      designCharge: 0,
      awaitingQuote: false,
    })),
    title: f.title,
    fastrack: f.fastrack,
    coupon: null,
    visit: { date: dayIso(o.visit.date), time: o.visit.time, address: o.visit.address, code: o.visit.code },
    referencePhoto: null,
    notes: null,
    bill: { stitching, homeVisit: q.homeVisit, fastrack: q.fastrack, visitWaiver: q.visitWaiver, discount: 0, rewards: 0, customerTotal: q.customerTotal, advance: q.advance, balance: q.balance, final: !!o.measurements },
    measurements: o.measurements ?? null,
    fabricNote: null,
    advancePayment: o.paidOn ? { paidAt: isoOf(o.paidOn), method: o.paidWith ?? 'UPI' } : null,
    balancePayment: o.balance ? { method: o.balance.method, paidAt: o.balance.paidOn ? isoOf(o.balance.paidOn) : null } : null,
    delivery: o.deliveryAgent || after(o.status) && o.outForDeliveryAt
      ? { by: 'agent', agent: { id: 'ag-ramesh', name: o.deliveryAgent?.name ?? 'Ramesh', phone: o.deliveryAgent?.phone ?? '9700011223', area: 'Jubilee Hills', vehicle: 'Bike', active: true }, at: isoOf(o.outForDeliveryAt) }
      : null,
    rating: o.rating ?? null,
    review: o.review ?? null,
    cancelReason: null,
    cancelledBy: null,
    refunded: 0,
    createdAt: isoOf(o.bookedOn),
    deliveredAt: o.deliveredOn ? isoOf(o.deliveredOn) : null,
    timeline: [
      { status: 'request', at: isoOf(o.bookedOn), by: 'customer', note: null },
      ...(after(o.status) ? [{ status: 'ready' as const, at: isoOf(o.stitchedOn ?? o.readyBy), by: 'partner' as const, note: null }] : []),
    ],
  };
}

export const fakeOrders: {
  byCustomer: Map<string, OrderView[]>;
  next: number;
  uploads: Map<string, string>;
  /** "test" like the local server; a test can switch to "razorpay" to open the (stubbed) Razorpay checkout. */
  gateway: 'test' | 'razorpay';
  checkouts: Array<{ orderId: string; part: string }>;
} = { byCustomer: new Map(), next: NEXT_ORDER_NUMBER, uploads: new Map(), gateway: 'test', checkouts: [] };

/** Her rewards (Phase 9): the balance, scratch cards and history, per customer. */
type Rewards = { balance: number; cards: ScratchCardView[]; entries: RewardEntryView[] };
export const fakeRewards = new Map<string, Rewards>();
/** What every new scratch card wins in the tests. */
export const TEST_SCRATCH_WIN = 75;
export const rewardsOf = (customerId: string): Rewards => {
  if (!fakeRewards.has(customerId)) fakeRewards.set(customerId, { balance: 0, cards: [], entries: [] });
  return fakeRewards.get(customerId)!;
};
export function moveRewards(customerId: string, kind: RewardEntryView['kind'], amount: number, orderId: string | null) {
  const r = rewardsOf(customerId);
  r.balance += amount;
  r.entries.unshift({ id: `re-${r.entries.length + 1}`, kind, amount, orderId, note: null, createdAt: new Date().toISOString() });
}
const giveCard = (customerId: string, orderId: string) => {
  const r = rewardsOf(customerId);
  if (!r.cards.some(c => c.orderId === orderId)) r.cards.unshift({ id: `sc-${orderId}`, orderId, amount: 0, scratched: false, createdAt: new Date().toISOString() });
};
/** Card amounts the server keeps hidden until she scratches. */
export const hiddenWins = new Map<string, number>();

export function resetFakeOrders() {
  // Priya scratched two cards (₹100 and ₹25) and used them on an earlier booking: ₹0 left, so
  // bookings in the tests cost what the boutique charges. A test can give her a balance.
  fakeRewards.clear();
  fakeRewards.set('cus-priya', {
    balance: 0,
    cards: [
      { id: 'sc-MB0987', orderId: 'MB0987', amount: 100, scratched: true, createdAt: '2026-11-18T12:30:00.000Z' },
      { id: 'sc-MB0921', orderId: 'MB0921', amount: 25, scratched: true, createdAt: '2026-11-02T07:30:00.000Z' },
    ],
    entries: [
      { id: 're-3', kind: 'used', amount: -125, orderId: 'MB1024', note: null, createdAt: '2026-11-20T05:00:00.000Z' },
      { id: 're-2', kind: 'scratch', amount: 100, orderId: 'MB0987', note: null, createdAt: '2026-11-18T12:31:00.000Z' },
      { id: 're-1', kind: 'scratch', amount: 25, orderId: 'MB0921', note: null, createdAt: '2026-11-02T07:31:00.000Z' },
    ],
  });
  fakeOrders.byCustomer = new Map([['cus-priya', seedOrders.map(sampleView)]]);
  fakeOrders.next = NEXT_ORDER_NUMBER;
  fakeOrders.uploads = new Map();
  fakeOrders.gateway = 'test';
  fakeOrders.checkouts = [];
}

const ok = (body: unknown, message?: string, status = 200): Res => ({ status, body: message ? { data: body, message } : { data: body } });
const fail = (status: number, message: string, code: string, fields?: Record<string, string>): Res => ({ status, body: { message, code, ...(fields ? { fields } : {}) } });
const invalid = (field: string, message: string) => fail(422, message, 'validation_failed', { [field]: message });
const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`;
const MOVED = 'This order has moved on. Please refresh to see its latest status.';

const todayIst = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
function slotError(settings: PlatformSettings, date: string, time: string): Res | null {
  if (!settings.visitSlots.includes(time)) return invalid('visit.time', 'Please pick one of the visit times shown.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < todayIst()) return invalid('visit.date', 'Please pick today or a later date for the visit.');
  return null;
}

const step = (o: OrderView, event: OrderEvent, by: 'customer' | 'partner' = 'customer'): boolean => {
  const next = nextStatus(o.status, event);
  if (!next) return false;
  o.status = next;
  o.timeline.push({ status: next, at: new Date().toISOString(), by, note: null });
  return true;
};

/** /me/orders… for the logged-in customer; null when the path isn't an order route. */
export function ordersRoute(
  method: string,
  path: string,
  body: Record<string, unknown>,
  me: Me,
  ctx: { settings: PlatformSettings; boutiques: BoutiqueDetail[]; referralCodes: { code: string; customerId: string }[]; referralReward: number },
): Res | null {
  if (!path.startsWith('/me/orders')) return null;
  const mine = fakeOrders.byCustomer.get(me.id) ?? [];
  fakeOrders.byCustomer.set(me.id, mine);

  if (path === '/me/orders' && method === 'GET') return { status: 200, body: { data: mine, meta: { page: 1, limit: 100, total: mine.length, totalPages: 1 } } };

  const couponOf = (code: string, stitching: number): Res | { code: string; amount: number } => {
    const c = findCoupon(code);
    // A friend's referral code (first booking only), like the server.
    const friend = c ? undefined : ctx.referralCodes.find(r => r.code === code.trim().toUpperCase());
    if (friend) {
      if (friend.customerId === me.id) return invalid('couponCode', 'That’s your own referral code · share it with friends instead.');
      if (mine.some(o => o.status !== 'cancelled' && o.status !== 'rejected')) return invalid('couponCode', 'A friend’s referral code works only on your first booking.');
      return { code: friend.code, amount: Math.min(ctx.referralReward, stitching) };
    }
    if (!c) return invalid('couponCode', 'That coupon code isn’t valid. Please check it and try again.');
    if (c.minOrder && stitching < c.minOrder) return invalid('couponCode', `This coupon needs stitching of ${rupees(c.minOrder)} or more.`);
    if (c.firstOrderOnly && mine.some(o => o.status !== 'cancelled' && o.status !== 'rejected')) return invalid('couponCode', 'This coupon is only for your first booking.');
    return { code: c.code, amount: couponDiscount(c, stitching) };
  };

  if (path === '/me/orders/coupon' && method === 'POST') {
    const r = couponOf(String(body.code ?? ''), Number(body.stitching ?? 0));
    return 'status' in r ? r : ok(r, `${r.code} applied · ${rupees(r.amount)} off.`);
  }

  if (path === '/me/orders' && method === 'POST') {
    const b = body as unknown as BookingRequest;
    const boutique = ctx.boutiques.find(x => x.id === b.boutiqueId);
    if (!boutique) return fail(404, 'We couldn’t find this boutique. It may not be live right now.', 'not_found');
    if (!boutique.online) return fail(400, `${boutique.name} isn’t taking new bookings right now. Please pick another boutique.`, 'boutique_offline');
    const address = me.addresses.find(a => a.id === b.addressId);
    if (!address) return invalid('addressId', 'We couldn’t find this address. It may have been removed.');
    const slot = slotError(ctx.settings, b.visit?.date ?? '', b.visit?.time ?? '');
    if (slot) return slot;
    if (!b.items?.length) return invalid('items', 'Please add at least one item to book.');
    const items = b.items.map((it, n) => {
      const level = designLevelsOfItem(it.itemId).find(l => l.id === it.designLevelId);
      const p = piecePrice(boutique.rateCard, it.itemId, it.designLevelId);
      return {
        id: `it-${fakeOrders.next}-${n}`,
        itemId: it.itemId,
        serviceId: serviceOfItem(it.itemId)?.id ?? it.itemId,
        name: findServiceItem(it.itemId)?.name ?? it.itemId,
        person: it.person,
        designLevelId: it.designLevelId,
        designName: level?.name ?? 'Basic Design',
        designKind: level?.kind ?? 'included',
        price: p.total,
        itemPrice: p.base,
        designCharge: p.design,
        awaitingQuote: p.quoteAtVisit,
      };
    });
    const stitching = items.reduce((s, i) => s + i.price, 0);
    let coupon: { code: string; amount: number } | null = null;
    if (b.couponCode) {
      const r = couponOf(b.couponCode, stitching);
      if ('status' in r) return r;
      coupon = r;
    }
    const fastrack = !!b.fastrack && boutique.fastrack;
    const q = quoteOrder({ stitching, fastrack, couponDiscount: coupon?.amount ?? 0, rewards: rewardsOf(me.id).balance }, ctx.settings);
    const id = orderIdFor(fakeOrders.next++);
    const now = new Date().toISOString();
    const referencePhoto = b.referencePhoto?.startsWith('asset:') ? b.referencePhoto : b.referencePhoto ? (fakeOrders.uploads.get(b.referencePhoto) ?? null) : null;
    const order: OrderView = {
      id,
      status: 'request',
      customer: { id: me.id, name: 'Priya Sharma', area: address.area },
      boutique: { id: boutique.id, name: boutique.name, area: boutique.area, ownerName: boutique.ownerName, ownerAvatar: boutique.ownerAvatar, phone: '9848012345', image: boutique.image },
      items,
      title: itemsTitle(items),
      fastrack,
      coupon,
      visit: { date: b.visit.date, time: b.visit.time, address: [address.flat, address.line1, address.area].filter(Boolean).join(', '), code: visitCodeFor(id) },
      referencePhoto,
      notes: b.notes ?? null,
      bill: { stitching, homeVisit: q.homeVisit, fastrack: q.fastrack, visitWaiver: q.visitWaiver, discount: q.discount, rewards: q.rewards, customerTotal: q.customerTotal, advance: q.advance, balance: q.balance, final: false },
      measurements: null,
      fabricNote: null,
      advancePayment: null,
      balancePayment: null,
      delivery: null,
      rating: null,
      review: null,
      cancelReason: null,
      cancelledBy: null,
      refunded: 0,
      createdAt: now,
      deliveredAt: null,
      timeline: [{ status: 'request', at: now, by: 'customer', note: null }],
    };
    mine.unshift(order);
    if (q.rewards) moveRewards(me.id, 'used', -q.rewards, id);
    return ok(order, `Booked for free! ${boutique.name} will confirm your visit soon · ${id}.`, 201);
  }

  const m = path.match(/^\/me\/orders\/([^/]+)(?:\/([a-z-]+(?:\/verify)?))?$/);
  if (!m) return null;
  const o = mine.find(x => x.id === decodeURIComponent(m[1]!));
  if (!o) return fail(404, 'We couldn’t find this order. It may have been removed.', 'not_found');
  const action = m[2];
  if (method === 'GET' && !action) return ok(o);
  if (method !== 'POST') return null;
  const now = new Date().toISOString();

  switch (action) {
    case 'cancel':
      if (!canCustomerCancel(o.status) || !step(o, { type: 'customerCancel' })) return fail(409, 'This order can’t be cancelled now — the tailor has already measured. Please contact support.', 'order_status');
      Object.assign(o, { cancelReason: body.reason ?? 'Cancelled by the customer', cancelledBy: 'customer' });
      if (o.bill.rewards) moveRewards(me.id, 'returned', o.bill.rewards, o.id);
      return ok(o, `${o.id} cancelled · nothing was charged.`);
    case 'reschedule': {
      if (o.status !== 'request' && o.status !== 'accepted') return fail(409, 'The visit can only be moved before the tailor arrives.', 'order_status');
      if (o.visit.date === body.date && o.visit.time === body.time) return fail(400, 'That’s the same date and time as now.', 'visit_same');
      const slot = slotError(ctx.settings, String(body.date), String(body.time));
      if (slot) return slot;
      o.visit = { ...o.visit, date: String(body.date), time: String(body.time) };
      return ok(o, `Visit moved to ${o.visit.date}, ${o.visit.time}.`);
    }
    case 'checkout': {
      // Like the server in test mode (PAYMENTS_DRIVER=test): no Razorpay keys, the site skips the checkout.
      const part = body.part === 'balance' ? 'balance' : 'advance';
      const due = part === 'advance' ? o.status === 'awaitingPayment' : o.status === 'outForDelivery' && !o.balancePayment?.paidAt;
      if (!due) return fail(409, 'There’s nothing to pay on this order right now.', 'order_status');
      const amount = part === 'advance' ? o.bill.advance : o.bill.balance;
      fakeOrders.checkouts.push({ orderId: o.id, part });
      return ok({
        paymentId: `p-${o.id}-${part}`,
        gateway: fakeOrders.gateway,
        keyId: fakeOrders.gateway === 'razorpay' ? 'rzp_test_key' : null,
        gatewayOrderId: `order_test_${o.id}_${part}`,
        amount,
        amountPaise: amount * 100,
        currency: 'INR',
        name: 'My Boutique',
        description: `${part === 'advance' ? 'Advance' : 'Balance'} for order #${o.id}`,
        prefill: { name: 'Priya Sharma', contact: '+919876543210' },
      });
    }
    case 'checkout/verify': {
      const okSignature = body.signature === 'test' ? /^pay_test_/.test(String(body.gatewayPaymentId)) : body.signature === 'rzp-signature';
      if (!okSignature) return fail(400, 'We couldn’t confirm this payment. If money left your account, it comes back within 5–7 days.', 'payment_not_verified');
      const part = String(body.gatewayOrderId).endsWith('_balance') ? 'balance' : 'advance';
      const via = String(body.via ?? (body.signature === 'test' ? 'Online' : 'UPI'));
      if (part === 'advance') {
        if (!step(o, { type: 'customerPay' })) return fail(409, 'There’s nothing to pay on this order right now.', 'order_status');
        o.advancePayment = { paidAt: now, method: via };
        return ok(o, `Advance ${rupees(o.bill.advance)} paid · stitching starts now.`);
      }
      if (o.status !== 'outForDelivery') return fail(409, 'There’s nothing to pay on this order right now.', 'order_status');
      o.balancePayment = { method: 'online', paidAt: now };
      return ok(o, `Balance ${rupees(o.bill.balance)} paid · confirm when you receive your order.`);
    }
    case 'pay':
      if (body.part === 'advance' || body.method === 'online') return fail(400, 'Please pay online through the secure checkout.', 'use_checkout');
      if (o.status !== 'outForDelivery') return fail(409, 'There’s nothing to pay on this order right now.', 'order_status');
      if (o.balancePayment?.paidAt) return fail(400, 'The balance is already paid.', 'already_paid');
      if (!ctx.settings.cashOnDelivery) return fail(400, 'Cash at delivery isn’t available right now. Please pay online.', 'cash_off');
      o.balancePayment = { method: 'cash', paidAt: null };
      return ok(o, `Please pay ${rupees(o.bill.balance)} in cash when your order arrives.`);
    case 'confirm-delivery':
      if (!canConfirmDelivery(o.status, !!o.balancePayment)) {
        if (o.status === 'outForDelivery') return fail(400, 'Please pay the balance (or choose cash) before confirming delivery.', 'balance_due');
        return fail(409, MOVED, 'order_status');
      }
      step(o, { type: 'customerConfirmDelivery' });
      Object.assign(o, { deliveredAt: now, rating: body.rating ?? null, review: body.review ?? null, balancePayment: { ...o.balancePayment!, paidAt: o.balancePayment!.paidAt ?? now } });
      if (body.rating) giveCard(me.id, o.id);
      return ok(o, 'Delivery confirmed · thank you for booking with us!');
    case 'rate':
      if (o.status !== 'delivered') return fail(400, 'You can rate an order once it’s delivered.', 'order_status');
      Object.assign(o, { rating: body.rating, review: body.review ?? null });
      giveCard(me.id, o.id);
      return ok(o, 'Thanks for rating your order!');
  }
  return null;
}

/** What the boutique does in the partner app, for tests that walk an order to its next step. */
export function partnerStep(orderId: string, event: OrderEvent, patch: Partial<OrderView> = {}) {
  for (const list of fakeOrders.byCustomer.values()) {
    const o = list.find(x => x.id === orderId);
    if (o && step(o, event, 'partner')) Object.assign(o, patch);
  }
}
