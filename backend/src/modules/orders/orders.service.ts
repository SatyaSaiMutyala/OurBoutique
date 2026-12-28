import {
  NEXT_ORDER_NUMBER,
  WORK_PROGRESS,
  couponDiscount,
  istDate,
  isWorkStatus,
  itemsTitle,
  nextStatus,
  orderIdFor,
  quoteOrder,
  visitCodeFor,
  type AppSettings,
  type Coupon,
  type OrderEvent as LifecycleEvent,
  type OrderMeasurements,
  type OrderQuote,
  type OrderStatus,
  type OrderView,
  type QuoteRates,
  TRIP_MAX_MS,
} from '../../contract/index.js';
import { prisma } from '../../db/prisma.js';
import type { Prisma } from '../../generated/prisma/client.js';
import type { OrderActor } from '../../generated/prisma/enums.js';
import { conflict, invalid, notFound } from '../../lib/ApiError.js';
import { Messages } from '../../lib/messages.js';
import { localPhone } from '../customers/customers.service.js';
import { paymentView } from '../payments/payments.service.js';
import { announceOrder } from '../../services/announce.js';
import { rewardsOnMove } from '../../services/rewards.js';
import { platformSettings } from '../../services/settings.js';
import { liveOrder } from '../../realtime/live.js';
import { pinOf, tripView } from '../trips/trips.view.js';
import { endTripsOnMove } from '../trips/trips.service.js';

/* ─── Reading orders ─────────────────────────────────────────── */

export const orderInclude = {
  items: { orderBy: { sortOrder: 'asc' } },
  events: { orderBy: { createdAt: 'asc' } },
  customer: { select: { id: true, name: true, phone: true, area: true } },
  boutique: { select: { id: true, name: true, area: true, ownerName: true, ownerAvatar: true, image: true, partner: { select: { phone: true } } } },
  deliveryAgent: true,
  // The trip going on now (at most one), live on her map.
  trips: { where: { endedAt: null }, orderBy: { startedAt: 'desc' }, take: 1 },
  payments: { include: { refunds: { orderBy: { createdAt: 'asc' } } }, orderBy: { createdAt: 'asc' } },
} satisfies Prisma.OrderInclude;

export type OrderRow = Prisma.OrderGetPayload<{ include: typeof orderInclude }>;

/** Who is looking: the boutique never sees the customer's number or the visit code; the customer never sees the commission. */
export type Audience = 'customer' | 'partner' | 'admin';

const iso = (d: Date | null) => (d ? d.toISOString() : null);

export const agentView = (a: NonNullable<OrderRow['deliveryAgent']>) => ({
  id: a.id,
  name: a.name,
  phone: localPhone(a.phone),
  area: a.area,
  vehicle: a.vehicle,
  active: a.active,
});

export function orderView(o: OrderRow, audience: Audience): OrderView {
  const view: OrderView = {
    id: o.id,
    status: o.status,
    customer: {
      id: o.customer.id,
      name: o.customer.name ?? 'Customer',
      area: o.visitArea ?? o.customer.area,
      ...(audience === 'admin' ? { phone: localPhone(o.customer.phone) } : {}),
    },
    boutique: { id: o.boutique.id, name: o.boutique.name, area: o.boutique.area, ownerName: o.boutique.ownerName, ownerAvatar: o.boutique.ownerAvatar, phone: o.boutique.partner.phone.replace(/^\+91/, ''), image: o.boutique.image },
    items: o.items.map(i => ({
      id: i.id,
      itemId: i.itemId,
      serviceId: i.serviceId,
      name: i.name,
      person: i.person,
      designLevelId: i.designLevelId,
      designName: i.designName,
      designKind: i.designKind,
      price: i.itemPrice + i.designCharge,
      itemPrice: i.itemPrice,
      designCharge: i.designCharge,
      awaitingQuote: i.awaitingQuote,
    })),
    title: itemsTitle(o.items),
    fastrack: o.fastrack,
    coupon: o.couponCode ? { code: o.couponCode, amount: o.couponDiscount } : null,
    visit: { date: o.visitDate, time: o.visitTime, address: o.visitAddress, pin: pinOf(o), ...(audience === 'partner' ? {} : { code: visitCodeFor(o.id) }) },
    referencePhoto: o.referencePhoto,
    notes: o.notes,
    bill: {
      stitching: o.stitching,
      homeVisit: o.homeVisit,
      fastrack: o.fastrackFee,
      visitWaiver: o.visitWaiver,
      discount: o.couponDiscount,
      rewards: o.rewardsUsed,
      customerTotal: o.customerTotal,
      advance: o.advance,
      balance: o.balance,
      final: o.billFinal,
    },
    measurements: (o.measurements as OrderMeasurements | null) ?? null,
    fabricNote: o.fabricNote,
    advancePayment: o.advancePaidAt ? { paidAt: o.advancePaidAt.toISOString(), method: o.advanceMethod ?? 'Online' } : null,
    balancePayment: o.balanceMethod ? { method: o.balanceMethod, paidAt: iso(o.balancePaidAt) } : null,
    delivery: o.handoverBy && o.handoverAt ? { by: o.handoverBy, agent: o.deliveryAgent ? agentView(o.deliveryAgent) : null, at: o.handoverAt.toISOString() } : null,
    trip: o.trips[0] && Date.now() - o.trips[0].startedAt.getTime() <= TRIP_MAX_MS ? tripView(o.trips[0]) : null,
    rating: o.rating,
    review: o.review,
    cancelReason: o.cancelReason,
    cancelledBy: o.cancelledBy === 'system' ? 'admin' : o.cancelledBy,
    refunded: o.refunded,
    createdAt: o.createdAt.toISOString(),
    deliveredAt: iso(o.deliveredAt),
    timeline: o.events.map(e => ({ status: e.status, at: e.createdAt.toISOString(), by: e.by, note: e.note })),
  };
  // Payment tries and refunds: the customer's receipts and the admin's money view (not the boutique's business).
  if (audience !== 'partner') view.payments = o.payments.filter(p => audience === 'admin' || p.status === 'paid').map(p => paymentView(p));
  if (audience !== 'customer') {
    view.earning = {
      bookingNo: o.bookingNo,
      commissionPct: o.commissionPct,
      commission: o.commission,
      partnerEarning: o.partnerEarning,
      freeBooking: o.bookingNo !== null && o.commissionPct === 0,
    };
  }
  return view;
}

export async function findOrder(where: Prisma.OrderWhereInput): Promise<OrderRow> {
  const row = await prisma.order.findFirst({ where, include: orderInclude });
  if (!row) throw notFound(Messages.orderNotFound);
  return row;
}

/* ─── Dates (India time) ─────────────────────────────────────── */

const IST_OFFSET_MIN = 330;
/** Today in India: "2026-12-25". */
export function todayIst(now = new Date()) {
  return new Date(now.getTime() + IST_OFFSET_MIN * 60_000).toISOString().slice(0, 10);
}
/** Minutes since midnight in India now. */
const minutesNowIst = (now = new Date()) => {
  const d = new Date(now.getTime() + IST_OFFSET_MIN * 60_000);
  return d.getUTCHours() * 60 + d.getUTCMinutes();
};
/** "4:00 PM" → 960 */
export function slotMinutes(slot: string) {
  const m = /^(\d{1,2}):(\d{2}) (AM|PM)$/.exec(slot);
  if (!m) return NaN;
  const h = (Number(m[1]) % 12) + (m[3] === 'PM' ? 12 : 0);
  return h * 60 + Number(m[2]);
}
const addDays = (date: string, days: number) => {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};
/** "2026-12-26" → "Sat, 26 Dec" */
export function dateLabel(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
}

/** "Thu, 24 Dec · 10:40 AM" in India time (when measurements were taken). */
export function nowLabelIst(now = new Date()) {
  const mins = minutesNowIst(now);
  const h = Math.floor(mins / 60);
  const time = `${h % 12 || 12}:${String(mins % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
  return `${dateLabel(todayIst(now))} · ${time}`;
}

/** Visits can be booked this far ahead. */
export const MAX_DAYS_AHEAD = 30;

/** A visit slot the customer may pick: one of the admin's slots, today (later than now) up to 30 days ahead. */
export function assertVisitSlot(settings: AppSettings, date: string, time: string) {
  const today = todayIst();
  if (!settings.visitSlots.includes(time)) throw invalid({ 'visit.time': Messages.slotUnavailable }, Messages.slotUnavailable);
  if (date < today) throw invalid({ 'visit.date': Messages.visitDatePast }, Messages.visitDatePast);
  if (date > addDays(today, MAX_DAYS_AHEAD)) throw invalid({ 'visit.date': Messages.visitDateTooFar(MAX_DAYS_AHEAD) }, Messages.visitDateTooFar(MAX_DAYS_AHEAD));
  if (date === today && slotMinutes(time) <= minutesNowIst()) throw invalid({ 'visit.time': Messages.visitTimePast }, Messages.visitTimePast);
}

/* ─── Prices ─────────────────────────────────────────────────── */

export const ratesOf = (s: AppSettings, commissionPct = s.commissionPct): QuoteRates => ({
  homeVisitFee: s.homeVisitFee,
  freeVisitFrom: s.freeVisitFrom,
  fastrackFee: s.fastrackFee,
  commissionPct,
  advancePct: s.advancePct,
});

type PricedItem = Omit<Prisma.OrderItemCreateManyOrderInput, 'sortOrder'>;

/**
 * Prices the customer's choices with the boutique's rate card and the admin's live services.
 * Anything the boutique no longer offers is refused with a sentence she understands.
 */
export async function priceItems(boutiqueId: string, items: Array<{ itemId: string; person: string; designLevelId: string }>): Promise<PricedItem[]> {
  const [services, prices, charges] = await Promise.all([
    prisma.service.findMany({
      where: { active: true },
      select: { id: true, name: true, subServices: { select: { id: true, name: true } }, designLevels: { select: { key: true, name: true, kind: true } } },
    }),
    prisma.boutiquePrice.findMany({ where: { boutiqueId }, select: { itemId: true, price: true } }),
    prisma.boutiqueDesignCharge.findMany({ where: { boutiqueId }, select: { serviceId: true, levelKey: true, amount: true } }),
  ]);
  const catalogue = new Map<string, { serviceId: string; name: string; levels: Map<string, { name: string; kind: 'included' | 'extra' | 'quote' }> }>();
  for (const s of services) {
    const levels = new Map(s.designLevels.map(l => [l.key, { name: l.name, kind: l.kind }]));
    if (s.subServices.length) s.subServices.forEach(t => catalogue.set(t.id, { serviceId: s.id, name: t.name, levels }));
    else catalogue.set(s.id, { serviceId: s.id, name: s.name, levels });
  }
  const priceOf = new Map(prices.filter(p => p.price > 0).map(p => [p.itemId, p.price]));
  const chargeOf = new Map(charges.map(c => [`${c.serviceId}:${c.levelKey}`, c.amount]));

  return items.map((it, i) => {
    const entry = catalogue.get(it.itemId);
    const itemPrice = priceOf.get(it.itemId);
    if (!entry || itemPrice === undefined) {
      const name = entry?.name ?? 'This item';
      throw invalid({ [`items.${i}.itemId`]: Messages.itemNotOffered(name) }, Messages.itemNotOffered(name));
    }
    const level = entry.levels.get(it.designLevelId);
    if (!level) throw invalid({ [`items.${i}.designLevelId`]: Messages.designNotAvailable(entry.name) }, Messages.designNotAvailable(entry.name));
    return {
      itemId: it.itemId,
      serviceId: entry.serviceId,
      name: entry.name,
      person: it.person,
      designLevelId: it.designLevelId,
      designName: level.name,
      designKind: level.kind,
      itemPrice,
      designCharge: level.kind === 'extra' ? (chargeOf.get(`${entry.serviceId}:${it.designLevelId}`) ?? 0) : 0,
      awaitingQuote: level.kind === 'quote',
    };
  });
}

export const stitchingOf = (items: Array<{ itemPrice: number; designCharge: number }>) => items.reduce((sum, i) => sum + i.itemPrice + i.designCharge, 0);

/** The bill columns kept on the order. */
export function billColumns(q: OrderQuote) {
  return {
    stitching: q.stitching,
    homeVisit: q.homeVisit,
    fastrackFee: q.fastrack,
    visitWaiver: q.visitWaiver,
    couponDiscount: q.discount,
    rewardsUsed: q.rewards,
    customerTotal: q.customerTotal,
    advance: q.advance,
    balance: q.balance,
    commission: q.commission,
    partnerEarning: q.partnerEarning,
  };
}

/** `rewards`: her rewards balance (booking) or what the order already uses (re-pricing): the quote takes what fits. */
export function quoteFor(items: Array<{ itemPrice: number; designCharge: number; name: string }>, opts: { fastrack: boolean; coupon: number; rewards?: number }, rates: QuoteRates) {
  return quoteOrder({ stitching: stitchingOf(items), fastrack: opts.fastrack, couponDiscount: opts.coupon, rewards: opts.rewards ?? 0, itemsLabel: itemsTitle(items) }, rates);
}

const couponFail = (message: string) => invalid({ couponCode: message }, message);

/**
 * The coupon's rupees off, or a 422 on `couponCode` saying why it doesn't apply. A friend's referral
 * code works too, on her first booking only (the admin's referral reward; the friend is rewarded at
 * delivery — `referrerId`).
 */
export async function couponFor(code: string, customerId: string, stitching: number): Promise<{ code: string; amount: number; referrerId: string | null }> {
  const typed = code.trim().toUpperCase();
  const firstBooking = async () => (await prisma.order.count({ where: { customerId, status: { notIn: ['cancelled', 'rejected'] } } })) === 0;
  const row = await prisma.coupon.findUnique({ where: { code: typed } });
  if (row) {
    if (!row.active || (row.validTill && row.validTill < istDate(new Date()))) throw couponFail(row.active ? Messages.couponExpired : Messages.couponOff);
    const coupon = couponOf(row);
    if (coupon.minOrder && stitching < coupon.minOrder) throw couponFail(Messages.couponMinOrder(coupon.minOrder));
    if (coupon.firstOrderOnly && !(await firstBooking())) throw couponFail(Messages.couponFirstOrder);
    return { code: coupon.code, amount: couponDiscount(coupon, stitching), referrerId: null };
  }
  const friend = await prisma.customer.findUnique({ where: { referralCode: typed }, select: { id: true, status: true } });
  if (!friend || friend.status !== 'active') throw couponFail(Messages.couponUnknown);
  if (friend.id === customerId) throw couponFail(Messages.referralOwnCode);
  if (!(await firstBooking())) throw couponFail(Messages.referralFirstOrder);
  const { referralReward } = await platformSettings();
  if (referralReward <= 0) throw couponFail(Messages.couponOff);
  return { code: typed, amount: Math.min(referralReward, stitching), referrerId: friend.id };
}

/** A coupons row as the contract's Coupon (no empty fields). */
export function couponOf(row: { code: string; title: string; description: string; flat: number | null; percent: number | null; maxOff: number | null; minOrder: number | null; firstOrderOnly: boolean; validTill: string | null }): Coupon {
  return {
    code: row.code,
    title: row.title,
    description: row.description,
    ...(row.flat ? { flat: row.flat } : {}),
    ...(row.percent ? { percent: row.percent } : {}),
    ...(row.maxOff ? { maxOff: row.maxOff } : {}),
    ...(row.minOrder ? { minOrder: row.minOrder } : {}),
    ...(row.firstOrderOnly ? { firstOrderOnly: true } : {}),
    ...(row.validTill ? { validTill: row.validTill } : {}),
  };
}

/* ─── Numbers ────────────────────────────────────────────────── */

/** The next order number: MB1045, MB1046… (global, never reused). */
export async function nextOrderNumber(tx: Prisma.TransactionClient) {
  const last = await tx.order.aggregate({ _max: { number: true } });
  return Math.max(NEXT_ORDER_NUMBER, (last._max.number ?? 0) + 1);
}
export { orderIdFor };

/* ─── Status changes ─────────────────────────────────────────── */

/** The contract decides; anything else means the order has moved on (409). */
export function nextOrFail(status: OrderStatus, event: LifecycleEvent, message: string = Messages.orderMovedOn): OrderStatus {
  const next = nextStatus(status, event);
  if (!next) throw conflict(message, 'order_status');
  return next;
}

/**
 * Saves a status change and its timeline entry together. `expect` guards against two people acting at
 * once: the update only applies while the order still has the status the action was checked against.
 */
export async function moveOrder(
  tx: Prisma.TransactionClient,
  order: { id: string; status: OrderStatus },
  next: OrderStatus,
  by: { type: OrderActor; id?: string | null },
  data: Prisma.OrderUncheckedUpdateManyInput = {},
  note?: string | null,
) {
  const res = await tx.order.updateMany({ where: { id: order.id, status: order.status }, data: { ...data, status: next } });
  if (res.count !== 1) throw conflict(Messages.orderMovedOn, 'order_status');
  await tx.orderEvent.create({ data: { orderId: order.id, status: next, by: by.type, actorId: by.id ?? null, note: note ?? null } });
  // A trip to her ends with the step it was for (the partner app hears so at its next point).
  await endTripsOnMove(tx, order.id, next);
  // Cancelled/rejected: her rewards go back; delivered: the friend who referred her is rewarded.
  await rewardsOnMove(tx, order.id, next);
  // The other side hears about it once the change is saved (dropped if it rolls back).
  announceOrder(order.id, next, by);
  // Open apps and the admin panel show the new status at once.
  liveOrder(order.id);
}

export const workLabel = (s: OrderStatus) => (isWorkStatus(s) ? WORK_PROGRESS[s].label : s);

/** The rate card rule: an order the boutique can't take because its deposit is due. */
export const depositBlocked = (b: { depositStatus: string; depositAmount: number }) => b.depositStatus === 'due' && b.depositAmount > 0;

