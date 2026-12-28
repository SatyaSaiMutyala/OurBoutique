import { isCompleteMeasurement, isValidVisitCode, MEASUREMENT_FIELDS, type OrderMeasurements, type WorkStatus } from '../../contract/index.js';
import { prisma } from '../../db/prisma.js';
import type { OrderActor } from '../../generated/prisma/enums.js';
import { badRequest, conflict, forbidden, invalid, notFound } from '../../lib/ApiError.js';
import { Messages } from '../../lib/messages.js';
import { assertDeliveryPartnersOn, platformSettings } from '../../services/settings.js';
import { depositAfterFreeBookings } from '../boutiques/boutiques.service.js';
import { recordOfflinePayment, refundableOf, refundOrder } from '../payments/payments.service.js';
import { announceBoutique } from '../../services/announce.js';
import { creditDelivery } from '../wallet/wallet.service.js';
import { giveScratchCard, moveRewards } from '../../services/rewards.js';
import { refreshRating } from '../reviews/reviews.service.js';
import { billColumns, depositBlocked, nowLabelIst, moveOrder, nextOrFail, quoteFor, ratesOf, workLabel, type OrderRow } from './orders.service.js';

/**
 * The order actions the boutique takes, shared with the admin panel (the admin can step in on any
 * order). Each one is checked by the contract's `nextStatus` and saved with its timeline entry.
 */
export type By = { type: OrderActor; id?: string | null };

/**
 * Accepts a request. The boutique's next booking number decides the commission: its free bookings take
 * none (unless the admin takes commission on them too). When the free bookings run out the security
 * deposit becomes due, and a boutique with a deposit due can't take new orders until it's paid.
 */
export async function acceptOrder(order: OrderRow, by: By) {
  const next = nextOrFail(order.status, { type: 'partnerAccept' });
  const settings = await platformSettings();
  await prisma.$transaction(async tx => {
    const b = await tx.boutique.findUniqueOrThrow({
      where: { id: order.boutiqueId },
      select: { bookingsDone: true, freeBookingsLeft: true, depositAmount: true, depositStatus: true, approvedAt: true },
    });
    if (by.type === 'partner' && depositBlocked(b)) throw forbidden(Messages.depositDueToAccept(b.depositAmount), 'deposit_due');
    const free = b.freeBookingsLeft > 0;
    const left = free ? b.freeBookingsLeft - 1 : 0;
    const commissionPct = free && !settings.commissionOnFreeBookings ? 0 : settings.commissionPct;
    const quote = quoteFor(order.items, { fastrack: order.fastrack, coupon: order.couponDiscount, rewards: order.rewardsUsed }, { ...ratesOf(settings, commissionPct), homeVisitFee: order.homeVisit, fastrackFee: order.fastrackFee || settings.fastrackFee });
    const depositStatus = depositAfterFreeBookings(b, left);
    await tx.boutique.update({
      where: { id: order.boutiqueId },
      data: { bookingsDone: { increment: 1 }, freeBookingsLeft: left, depositStatus },
    });
    if (free && left === 1) announceBoutique(order.boutiqueId, { type: 'lastFreeBooking' });
    if (depositStatus === 'due' && b.depositStatus !== 'due' && b.depositAmount > 0) announceBoutique(order.boutiqueId, { type: 'depositDue' });
    await moveOrder(tx, order, next, by, { bookingNo: b.bookingsDone + 1, commissionPct, commission: quote.commission, partnerEarning: quote.partnerEarning });
  });
}

export async function rejectOrder(order: OrderRow, by: By, reason: string) {
  const next = nextOrFail(order.status, { type: 'partnerReject' });
  await prisma.$transaction(tx => moveOrder(tx, order, next, by, { cancelReason: reason, cancelledBy: by.type === 'admin' ? 'admin' : 'partner' }, reason));
}

/** The tailor checks the code the customer shows at the door ("TV1024" or just "1024"). */
export function assertVisitCode(order: { id: string }, code: string) {
  if (!isValidVisitCode(order.id, code)) throw badRequest(Messages.visitCodeWrong, 'visit_code_wrong');
}

/**
 * Measurements and fabric at the visit. Every person's values must be complete, and a custom design
 * needs the tailor's price: the bill is final from here, and the customer pays the advance on it.
 */
export async function submitMeasurements(
  order: OrderRow,
  by: By,
  body: { code: string; people: Array<{ person: string; values: Array<number | null> }>; fabricNote?: string | null; quotes?: Record<string, number> },
  takenBy: string,
) {
  nextOrFail(order.status, { type: 'partnerSubmitMeasurements' });
  assertVisitCode(order, body.code);
  const people = body.people.map(p => ({ person: p.person.trim(), values: p.values.map(v => (v === null ? NaN : v)) }));
  for (const [i, p] of people.entries()) {
    if (!isCompleteMeasurement(p)) throw invalid({ [`people.${i}`]: Messages.measurementsIncomplete(p.person) }, Messages.measurementsIncomplete(p.person));
  }
  const items = order.items.map(it => {
    if (!it.awaitingQuote) return it;
    const quote = body.quotes?.[it.id];
    if (quote === undefined) throw invalid({ [`quotes.${it.id}`]: Messages.quoteNeeded(it.name) }, Messages.quoteNeeded(it.name));
    return { ...it, designCharge: quote };
  });
  const settings = await platformSettings();
  const quote = quoteFor(items, { fastrack: order.fastrack, coupon: order.couponDiscount, rewards: order.rewardsUsed }, { ...ratesOf(settings, order.commissionPct), homeVisitFee: order.homeVisit, fastrackFee: order.fastrackFee || settings.fastrackFee });
  const measurements: OrderMeasurements = {
    takenBy,
    takenOn: nowLabelIst(),
    people: people.map(p => ({ person: p.person, values: p.values.slice(0, MEASUREMENT_FIELDS.length) })),
  };
  await prisma.$transaction(async tx => {
    for (const it of items) if (it.awaitingQuote) await tx.orderItem.update({ where: { id: it.id }, data: { designCharge: it.designCharge, awaitingQuote: false } });
    await moveOrder(tx, order, 'awaitingPayment', by, { ...billColumns(quote), couponDiscount: order.couponDiscount, billFinal: true, measurements, fabricNote: body.fabricNote ?? null });
    // A smaller bill can't use all her rewards: the rest goes back.
    if (order.rewardsUsed > quote.rewards) await moveRewards(tx, order.customerId, 'returned', order.rewardsUsed - quote.rewards, { orderId: order.id, note: 'Bill changed' });
  });
  return quote;
}

export async function setWorkStage(order: OrderRow, by: By, status: WorkStatus) {
  if (order.status === status) throw badRequest(Messages.stageSame(workLabel(status)), 'stage_same');
  const next = nextOrFail(order.status, { type: 'partnerSetWorkStatus', status });
  await prisma.$transaction(tx => moveOrder(tx, order, next, by));
}

/** Ready → out for delivery: the tailor takes it, or one of our delivery partners does. */
export async function handOver(order: OrderRow, by: By, agentId: string | null) {
  const next = nextOrFail(order.status, { type: 'partnerHandover' });
  let agentName: string | null = null;
  if (agentId) {
    await assertDeliveryPartnersOn();
    const agent = await prisma.deliveryAgent.findUnique({ where: { id: agentId } });
    if (!agent) throw notFound(Messages.agentNotFound);
    if (!agent.active) throw badRequest(Messages.agentInactive(agent.name), 'agent_inactive');
    agentName = agent.name;
  }
  await prisma.$transaction(tx =>
    moveOrder(tx, order, next, by, { handoverBy: agentId ? 'agent' : 'self', deliveryAgentId: agentId, handoverAt: new Date() }, agentName ? `With ${agentName}` : null),
  );
  return agentName;
}

/**
 * Delivered: a cash balance counts as collected now, and the boutique's wallet gets its earning
 * (`walletCredit`: the cash it kept is taken off). Its orders-done count and rating move.
 */
export async function recordDelivery(order: OrderRow, by: By, rating?: number, review?: string | null) {
  const next = nextOrFail(order.status, { type: 'customerConfirmDelivery' });
  if (!order.balanceMethod) throw badRequest(Messages.confirmNeedsBalance, 'balance_due');
  const now = new Date();
  await prisma.$transaction(async tx => {
    await moveOrder(tx, order, next, by, {
      deliveredAt: now,
      balancePaidAt: order.balancePaidAt ?? now,
      ...(rating ? { rating, review: review ?? null, reviewedAt: now } : {}),
    });
    // The cash handed over at the door, as a payment record (Money → Payments).
    if (order.balanceMethod === 'cash') await recordOfflinePayment(tx, order, 'balance', order.balance, 'cash', 'Cash', by.type === 'admin' ? (by.id ?? null) : null);
    await creditDelivery(tx, order);
    await tx.boutique.update({ where: { id: order.boutiqueId }, data: { ordersDone: { increment: 1 } } });
    if (rating) {
      await refreshRating(tx, order.boutiqueId);
      // Rated: a scratch card for her Rewards.
      await giveScratchCard(tx, order.customerId, order.id);
    }
  });
}

/**
 * Anything before delivery can be cancelled by the admin. `refund` rupees (by default everything paid)
 * go back through Razorpay, advance first; returns what didn't go through.
 */
export async function adminCancel(order: OrderRow, by: By, reason: string, refund: number | undefined) {
  if (order.status === 'delivered' || order.status === 'cancelled' || order.status === 'rejected') throw conflict(Messages.orderMovedOn, 'order_status');
  const paid = await refundableOf(order.id);
  const amount = refund ?? paid;
  if (amount > paid) throw badRequest(Messages.refundTooMuch(paid), 'refund_too_much');
  await prisma.$transaction(tx => moveOrder(tx, order, 'cancelled', by, { cancelReason: reason, cancelledBy: 'admin' }, reason));
  if (amount <= 0) return { refunded: 0, failed: 0 };
  return refundOrder(order.id, amount, `Order cancelled: ${reason}`, by.id ?? null);
}
