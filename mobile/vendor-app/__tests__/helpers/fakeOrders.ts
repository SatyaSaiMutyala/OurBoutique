/* eslint-env jest */
import {
  canMarkReached,
  distanceLabel,
  isTripPoint,
  metresToDoor,
  tripKindFor,
  isCompleteMeasurement,
  isValidVisitCode,
  itemsTitle,
  nextStatus,
  quoteOrder,
  type DeliveryAgentView,
  type OrderEvent,
  type OrderStatus,
  type OrderView,
  type PlatformSettings,
  type WorkStatus,
} from '../../src/contract';
import { seedOrders } from '../../src/data/orders';
import type { VendorOrder } from '../../src/types/models';
import { fabricNoteOf } from '../../src/utils/orderView';

/**
 * The tailoring-order part of the fake partner API (backend/src/modules/orders/partner.routes.ts): same
 * routes, rules and messages. Sri Vani starts with the sample orders, as the seeded database has them;
 * the customer's steps (paying, confirming) are made with `customerStep`, as her app would.
 */
type Res = { status: number; body: unknown };
type Boutique = { id: string; ownerName: string; deposit: { amount: number; status: string }; freeBookingsLeft: number; bookingsDone: number };

const MONTH: Record<string, string> = { Oct: '10', Nov: '11', Dec: '12' };
/** "Wed, 3 Dec · 4:40 PM" → an ISO time (2025, India) — only to rebuild the samples. */
function isoOf(label: string | undefined, fallbackTime = '10:00 AM'): string {
  const m = label?.match(/(\d{1,2}) (\w{3})(?:.*?(\d{1,2}):(\d{2}) ([AP]M))?/);
  if (!m) return '2025-12-03T04:30:00.000Z';
  const [, d, mon, h, min, ap] = m;
  const [fh, fm, fap] = fallbackTime.match(/(\d{1,2}):(\d{2}) ([AP]M)/)!.slice(1);
  const hour = (Number(h ?? fh) % 12) + ((ap ?? fap) === 'PM' ? 12 : 0);
  return new Date(`2025-${MONTH[mon!] ?? '12'}-${d!.padStart(2, '0')}T${String(hour).padStart(2, '0')}:${min ?? fm}:00+05:30`).toISOString();
}
const dayIso = (label: string) => new Date(Date.parse(isoOf(label)) + 330 * 60000).toISOString().slice(0, 10);
const minusDays = (day: string, n: number) => {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString().slice(0, 10);
};
const slug = (name: string) => name.toLowerCase().replace(/[^a-z]+/g, '-');

export const RAMESH: DeliveryAgentView = { id: 'ag-ramesh', name: 'Ramesh', phone: '9700011223', area: 'Jubilee Hills', vehicle: 'Bike', active: true };
export const SURESH: DeliveryAgentView = { id: 'ag-suresh', name: 'Suresh', phone: '9700044556', area: 'Madhapur', vehicle: 'Bike', active: true };

/** One partner sample order as the API sends it (dates chosen so its due day reads as in the sample). */
function sampleView(o: VendorOrder, n: number): OrderView {
  const stitching = o.items.reduce((s, i) => s + i.price, 0);
  const fastrack = o.speed === 'fastrack';
  const q = quoteOrder({ stitching, fastrack });
  const beforeVisit = o.stage === 'request' || o.stage === 'accepted' || o.stage === 'cancelled' || o.stage === 'rejected';
  const visitDay = beforeVisit ? dayIso(o.visit.date) : minusDays(dayIso(o.dueDate), fastrack ? 1 : 3);
  const created = o.stage === 'request' && o.respondMins !== undefined ? new Date(Date.now() - (30 - o.respondMins) * 60000).toISOString() : `${minusDays(visitDay, 1)}T04:30:00.000Z`;
  return {
    id: o.id,
    status: o.stage,
    customer: { id: `cus-${slug(o.customer.firstName)}`, name: o.customer.name, area: o.area },
    boutique: { id: 'sri-vani', name: 'Sri Vani Boutique', area: 'Jubilee Hills', ownerName: 'Lakshmi Devi', ownerAvatar: 'asset:person/lakshmi', phone: '9876543210', image: 'asset:cover/sri-vani' },
    items: o.items.map((i, k) => ({
      id: `${o.id}-${k}`,
      itemId: slug(i.name),
      serviceId: slug(i.name),
      name: i.name,
      person: i.person,
      designLevelId: slug(i.design?.name ?? 'basic'),
      designName: i.design?.name ?? 'Basic Design',
      designKind: i.design?.kind ?? 'included',
      price: i.price,
      itemPrice: i.price - (i.design?.charge ?? 0),
      designCharge: i.design?.charge ?? 0,
      awaitingQuote: i.design?.kind === 'quote' && !i.design.charge,
    })),
    title: o.title,
    fastrack,
    coupon: null,
    visit: { date: visitDay, time: o.visit.time, address: o.address },
    referencePhoto: null,
    notes: o.note ?? null,
    bill: { stitching, homeVisit: q.homeVisit, fastrack: q.fastrack, visitWaiver: q.visitWaiver, discount: 0, rewards: 0, customerTotal: q.customerTotal, advance: q.advance, balance: q.balance, final: !!o.measurements },
    measurements: o.measurements ?? null,
    fabricNote: o.fabric ? fabricNoteOf(o.fabric) : null,
    advancePayment: o.paidAt ? { paidAt: isoOf(o.paidAt), method: 'PhonePe UPI' } : null,
    balancePayment: o.balance ? { method: o.balance.method, paidAt: o.balance.paidAt ? isoOf(o.balance.paidAt) : null } : null,
    delivery: o.stage === 'outForDelivery' || o.stage === 'delivered' ? { by: o.deliveredBy === 'self' ? 'self' : 'agent', agent: o.deliveredBy === 'self' ? null : RAMESH, at: isoOf(o.deliveredAt) } : null,
    rating: o.review?.rating ?? null,
    review: o.review?.text ?? null,
    cancelReason: null,
    cancelledBy: null,
    refunded: 0,
    createdAt: created,
    deliveredAt: o.deliveredAt ? isoOf(o.deliveredAt) : null,
    timeline: [],
    earning: o.stage === 'request' ? { bookingNo: null, commissionPct: 15, commission: q.commission, partnerEarning: q.partnerEarning, freeBooking: false } : { bookingNo: 10 + n, commissionPct: 15, commission: q.commission, partnerEarning: q.partnerEarning, freeBooking: false },
  };
}

export const fakeOrders: { list: OrderView[]; agents: DeliveryAgentView[]; tripsStarted: number } = { list: [], agents: [], tripsStarted: 0 };

export function resetFakeOrders() {
  fakeOrders.list = seedOrders.map(sampleView);
  fakeOrders.agents = [RAMESH, { ...SURESH }];
  fakeOrders.tripsStarted = 0;
}

const ok = (body: unknown, message?: string): Res => ({ status: 200, body: message ? { data: body, message } : { data: body } });
const fail = (status: number, message: string, code: string, fields?: Record<string, string>): Res => ({ status, body: { message, code, ...(fields ? { fields } : {}) } });
const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`;
const MOVED = 'This order has moved on. Please refresh to see its latest status.';
const STAGE_LABEL: Record<string, string> = { fabricCollected: 'Fabric collected', cutting: 'Cutting', stitching: 'Stitching', qualityCheck: 'Quality check', ready: 'Ready for delivery' };
const nowLabel = () => {
  const d = new Date(Date.now() + 330 * 60000);
  const W = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const h = d.getUTCHours();
  return `${W[d.getUTCDay()]}, ${d.getUTCDate()} ${M[d.getUTCMonth()]} · ${h % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};

const move = (o: OrderView, event: OrderEvent, by: 'customer' | 'partner' = 'partner'): boolean => {
  const next = nextStatus(o.status, event);
  if (!next) return false;
  o.status = next;
  o.timeline.push({ status: next, at: new Date().toISOString(), by, note: null });
  return true;
};

/** /partner/orders… and /partner/delivery-agents for the logged-in boutique; null when the path isn't one of them. */
export function partnerOrdersRoute(method: string, path: string, body: Record<string, unknown>, me: { status: string; boutique: Boutique | null }, settings: PlatformSettings): Res | null {
  if (!path.startsWith('/partner/orders') && path !== '/partner/delivery-agents') return null;
  if (me.status !== 'approved' || !me.boutique) return fail(403, 'Your boutique is waiting for approval. We’ll let you know once it’s live.', 'partner_pending');
  const b = me.boutique;

  if (path === '/partner/delivery-agents' && method === 'GET') return ok(settings.deliveryPartners ? fakeOrders.agents.filter(a => a.active) : []);
  if (path === '/partner/orders' && method === 'GET') return { status: 200, body: { data: fakeOrders.list, meta: { page: 1, limit: 100, total: fakeOrders.list.length, totalPages: 1 } } };

  const m = path.match(/^\/partner\/orders\/([^/]+)(?:\/([a-z-]+(?:\/[a-z]+)?))?$/);
  if (!m) return null;
  const o = fakeOrders.list.find(x => x.id === decodeURIComponent(m[1]!));
  if (!o) return fail(404, 'We couldn’t find this order. It may have been removed.', 'not_found');
  const action = m[2];
  if (method === 'GET' && !action) return ok(o);
  if (method !== 'POST') return null;

  switch (action) {
    case 'accept': {
      if (!nextStatus(o.status, { type: 'partnerAccept' })) return fail(409, MOVED, 'order_status');
      if (b.deposit.status === 'due' && b.deposit.amount > 0) return fail(403, `Pay your ${rupees(b.deposit.amount)} security deposit to take new orders. Your current orders carry on as usual.`, 'deposit_due');
      const free = b.freeBookingsLeft > 0;
      const pct = free && !settings.commissionOnFreeBookings ? 0 : settings.commissionPct;
      const q = quoteOrder({ stitching: o.bill.stitching, fastrack: o.fastrack }, { ...settings, commissionPct: pct });
      b.freeBookingsLeft = free ? b.freeBookingsLeft - 1 : 0;
      b.bookingsDone += 1;
      if (free && b.freeBookingsLeft === 0 && b.deposit.amount > 0) b.deposit.status = 'due';
      move(o, { type: 'partnerAccept' });
      o.earning = { bookingNo: b.bookingsDone, commissionPct: pct, commission: q.commission, partnerEarning: q.partnerEarning, freeBooking: pct === 0 };
      return ok(o, `${o.id} accepted · the customer can see the visit.`);
    }
    case 'reject': {
      const reason = String(body.reason ?? '').trim();
      if (reason.length < 3) return fail(422, 'Please tell the customer why you can’t take this order.', 'validation_failed', { reason: 'Please tell the customer why you can’t take this order.' });
      if (!move(o, { type: 'partnerReject' })) return fail(409, MOVED, 'order_status');
      Object.assign(o, { cancelReason: reason, cancelledBy: 'partner' });
      return ok(o, `${o.id} declined · the customer has been told.`);
    }
    case 'visit-code':
      if (!isValidVisitCode(o.id, String(body.code ?? ''))) return fail(400, 'Code doesn’t match · ask the customer for the code shown in her app.', 'visit_code_wrong');
      return ok({ matched: true }, 'Code matched · you can take the measurements.');
    case 'measurements': {
      if (!nextStatus(o.status, { type: 'partnerSubmitMeasurements' })) return fail(409, MOVED, 'order_status');
      if (!isValidVisitCode(o.id, String(body.code ?? ''))) return fail(400, 'Code doesn’t match · ask the customer for the code shown in her app.', 'visit_code_wrong');
      const people = (body.people as Array<{ person: string; values: Array<number | null> }>).map(p => ({ person: p.person, values: p.values.map(v => (v === null ? NaN : v)) }));
      const bad = people.find(p => !isCompleteMeasurement(p));
      if (bad) return fail(422, `Fill all the measurements for ${bad.person}.`, 'validation_failed');
      const quotes = (body.quotes ?? {}) as Record<string, number>;
      const missing = o.items.find(i => i.awaitingQuote && quotes[i.id] === undefined);
      if (missing) return fail(422, `Enter your price for the custom design on ${missing.name}.`, 'validation_failed');
      o.items = o.items.map(i => (i.awaitingQuote ? { ...i, designCharge: quotes[i.id]!, price: i.itemPrice + quotes[i.id]!, awaitingQuote: false } : i));
      const stitching = o.items.reduce((s, i) => s + i.price, 0);
      const q = quoteOrder({ stitching, fastrack: o.fastrack, couponDiscount: o.bill.discount });
      o.bill = { ...o.bill, stitching, customerTotal: q.customerTotal, advance: q.advance, balance: q.balance, final: true };
      o.title = itemsTitle(o.items);
      o.measurements = { takenBy: b.ownerName, takenOn: nowLabel(), people };
      o.fabricNote = (body.fabricNote as string | null) ?? null;
      move(o, { type: 'partnerSubmitMeasurements' });
      return ok(o, `Measurements saved · ${o.customer.name} pays the advance ${rupees(q.advance)} in her app.`);
    }
    case 'stage': {
      const status = body.status as OrderStatus;
      if (o.status === status) return fail(400, `The order is already at ${STAGE_LABEL[status] ?? status}.`, 'stage_same');
      if (!move(o, { type: 'partnerSetWorkStatus', status: status as WorkStatus })) return fail(409, MOVED, 'order_status');
      return ok(o, `Stage updated · ${STAGE_LABEL[status]}.`);
    }
    /* Live trips (backend trips.service.ts): same rules and sentences. */
    case 'trip': {
      const kind = tripKindFor(o);
      if (!kind) return fail(400, 'There’s no trip to make for this order right now.', 'trip_not_now');
      const first = o.customer.name.trim().split(/\s+/)[0] || 'The customer';
      if (!o.trip || o.trip.endedAt || o.trip.kind !== kind) {
        // One trip per phone: any other open trip of this boutique ends.
        for (const other of fakeOrders.list) if (other.trip && !other.trip.endedAt) other.trip = { ...other.trip, endedAt: new Date().toISOString() };
        o.trip = { id: `trip-${o.id}-${kind}`, kind, startedAt: new Date().toISOString(), reachedAt: null, endedAt: null, last: null };
        fakeOrders.tripsStarted += 1;
      }
      return ok({ order: o, tripToken: `trip-token-${o.id}` }, kind === 'visit' ? `Trip started · ${first} can see you on the map. Tap Reached at her door.` : `Delivery trip started · ${first} can see you on the map.`);
    }
    case 'trip/reached': {
      if (!o.trip || o.trip.endedAt) return fail(400, 'This trip has already ended.', 'trip_not_going');
      const door = o.visit.pin ?? null;
      const accuracy = typeof body.accuracy === 'number' ? body.accuracy : null;
      const here = isTripPoint(body) ? { lat: body.lat, lng: body.lng, accuracy } : null;
      if (door && !here) return fail(400, 'We couldn’t read your location. Turn on Location and try again.', 'needs_location');
      if (!canMarkReached(here, door)) return fail(400, `You are ${distanceLabel(metresToDoor(here, door) ?? 0)} from the customer. Tap Reached within 200 m of the address.`, 'too_far');
      const at = new Date().toISOString();
      o.trip = { ...o.trip, reachedAt: at, endedAt: at };
      const first = o.customer.name.trim().split(/\s+/)[0] || 'The customer';
      return ok(o, `Reached · ${first} knows you’re at the door.`);
    }
    case 'trip/stop': {
      if (!o.trip || o.trip.endedAt) return fail(400, 'This trip has already ended.', 'trip_not_going');
      o.trip = { ...o.trip, endedAt: new Date().toISOString() };
      return ok(o, 'Trip ended · location sharing stopped.');
    }
    case 'handover': {
      if (body.by === 'agent' && !settings.deliveryPartners) return fail(400, 'Delivery partners are switched off. The boutique delivers this order itself.', 'delivery_partners_off');
      const agent = body.by === 'agent' ? fakeOrders.agents.find(a => a.id === body.agentId) : null;
      if (body.by === 'agent' && !agent) return fail(404, 'We couldn’t find this delivery partner.', 'not_found');
      if (agent && !agent.active) return fail(400, `${agent.name} isn’t taking deliveries right now. Please choose another delivery partner.`, 'agent_inactive');
      if (!move(o, { type: 'partnerHandover' })) return fail(409, MOVED, 'order_status');
      o.delivery = { by: agent ? 'agent' : 'self', agent: agent ?? null, at: new Date().toISOString() };
      return ok(o, agent ? `Handed to ${agent.name} · the customer pays the balance and confirms delivery.` : 'Handed over · the customer pays the balance and confirms delivery.');
    }
  }
  return null;
}

/** What the customer does in her app (pay the advance, choose how to pay the balance, confirm delivery). */
export function customerStep(orderId: string, event: OrderEvent, patch: Partial<OrderView> = {}) {
  const o = fakeOrders.list.find(x => x.id === orderId);
  if (o && move(o, event, 'customer')) Object.assign(o, patch);
}

/** A change the customer makes in her app without moving the order (e.g. choosing cash for the balance). */
export function customerPatch(orderId: string, patch: Partial<OrderView>) {
  const o = fakeOrders.list.find(x => x.id === orderId);
  if (o) Object.assign(o, patch);
}
