import { nextStatus, paymentMethodLabel, type CheckoutResult, type CheckoutView, type PaymentPart, type PaymentView } from '../../contract/index.js';
import { prisma } from '../../db/prisma.js';
import type { Prisma } from '../../generated/prisma/client.js';
import type { PaymentGateway } from '../../generated/prisma/enums.js';
import { ApiError, badRequest, conflict, notFound, unavailable } from '../../lib/ApiError.js';
import { Messages } from '../../lib/messages.js';
import { gateway, type PaymentGatewayDriver } from '../../services/payments/index.js';
import { testGateway } from '../../services/payments/test.js';
import { placeDressOrder } from '../dresses/dresses.service.js';
import { moveOrder, nextOrFail, type OrderRow } from '../orders/orders.service.js';
import { announceBoutique } from '../../services/announce.js';
import { liveDressOrder, liveOrder } from '../../realtime/live.js';

/**
 * Phase 5 — the customer pays the advance (after measurements) and the balance (at delivery) through
 * Razorpay. Each try is a `Payment`: made `created` with its Razorpay order, marked `paid` by the
 * checkout's signature or by the webhook (whichever comes first; both are safe to repeat).
 */

/** The brand at the top of the checkout. */
const CHECKOUT_NAME = 'My Boutique';
/** An unpaid checkout for the same amount is opened again instead of making a new Razorpay order. */
const REUSE_CHECKOUT_MS = 30 * 60_000;

type By = { type: 'customer' | 'partner' | 'admin' | 'system'; id?: string | null };
/** The parts of a tailoring order (a deposit belongs to a boutique). */
type OrderPart = Exclude<PaymentPart, 'deposit' | 'dress'>;

export const paymentInclude = { refunds: { orderBy: { createdAt: 'asc' } } } satisfies Prisma.PaymentInclude;
export type PaymentRow = Prisma.PaymentGetPayload<{ include: typeof paymentInclude }>;

const iso = (d: Date | null) => (d ? d.toISOString() : null);

export function paymentView(p: PaymentRow, extra: Pick<PaymentView, 'customer' | 'boutique'> = {}): PaymentView {
  return {
    id: p.id,
    orderId: p.orderId,
    dressOrderId: p.dressOrderId,
    part: p.part,
    amount: p.amount,
    gateway: p.gateway,
    status: p.status,
    method: p.method,
    gatewayPaymentId: p.gatewayPaymentId,
    failureReason: p.failureReason,
    refunded: p.refunded,
    createdAt: p.createdAt.toISOString(),
    paidAt: iso(p.paidAt),
    refunds: p.refunds.map(r => ({
      id: r.id,
      amount: r.amount,
      status: r.status,
      reason: r.reason,
      failureReason: r.failureReason,
      createdAt: r.createdAt.toISOString(),
      processedAt: iso(r.processedAt),
    })),
    ...extra,
  };
}

/* ─── Checkout ───────────────────────────────────────────────── */

/** What she owes now for this part, or a friendly refusal. */
export function amountDue(order: Pick<OrderRow, 'status' | 'advance' | 'balance' | 'balancePaidAt'>, part: OrderPart): number {
  if (part === 'advance') {
    nextOrFail(order.status, { type: 'customerPay' }, Messages.nothingToPay);
    if (order.advance <= 0) throw badRequest(Messages.nothingToPay, 'nothing_to_pay');
    return order.advance;
  }
  if (order.status !== 'outForDelivery') throw conflict(Messages.nothingToPay, 'order_status');
  if (order.balancePaidAt) throw badRequest(Messages.balanceAlreadyPaid, 'already_paid');
  if (order.balance <= 0) throw badRequest(Messages.nothingToPay, 'nothing_to_pay');
  return order.balance;
}

/** Makes (or reopens) the Razorpay order the app's checkout opens with. */
export async function startCheckout(order: OrderRow, part: OrderPart, customer: { name: string | null; phone: string; email: string | null }): Promise<CheckoutView> {
  const amount = amountDue(order, part);
  return checkoutFor({ orderId: order.id }, part, amount, `${part === 'advance' ? 'Advance' : 'Balance'} for order #${order.id}`, customer);
}

/** A boutique's security deposit, paid in the partner app once its free bookings are used up. */
export async function startDepositCheckout(boutique: { id: string; depositAmount: number; depositStatus: string }, partner: { name: string | null; phone: string }) {
  if (boutique.depositStatus !== 'due' || boutique.depositAmount <= 0) throw badRequest(Messages.depositNotDue, 'deposit_not_due');
  return checkoutFor({ boutiqueId: boutique.id }, 'deposit', boutique.depositAmount, 'Security deposit', { ...partner, email: null });
}

/** A dress order, paid up front (it must still be unpaid). */
export async function startDressCheckout(order: { id: string; status: string; total: number }, customer: { name: string | null; phone: string; email: string | null }) {
  if (order.status !== 'unpaid') throw conflict(order.status === 'cancelled' ? Messages.dressOrderNotUnpaid : Messages.dressOrderPaid, 'order_status');
  return checkoutFor({ dressOrderId: order.id }, 'dress', order.total, `Dress order #${order.id}`, customer);
}

/** Makes (or reopens, within 30 min for the same amount) the Razorpay order for one payment. */
async function checkoutFor(
  owner: Owner,
  part: PaymentPart,
  amount: number,
  description: string,
  payer: { name: string | null; phone: string; email: string | null },
): Promise<CheckoutView> {
  let payment = await prisma.payment.findFirst({
    where: { ...owner, part, amount, status: 'created', gateway: gateway.name, createdAt: { gt: new Date(Date.now() - REUSE_CHECKOUT_MS) } },
    orderBy: { createdAt: 'desc' },
  });
  if (!payment) {
    const [key, ref] = owner.orderId ? ['orderId', owner.orderId] : owner.dressOrderId ? ['dressOrderId', owner.dressOrderId] : ['boutiqueId', owner.boutiqueId!];
    const gw = await gateway.createOrder({
      amountPaise: amount * 100,
      receipt: `${ref}-${part}-${Date.now().toString(36)}`,
      notes: { [key]: ref, part },
    });
    payment = await prisma.payment.create({ data: { ...owner, part, amount, gateway: gateway.name, gatewayOrderId: gw.id } });
  }
  return {
    paymentId: payment.id,
    gateway: gateway.name,
    keyId: gateway.keyId,
    gatewayOrderId: payment.gatewayOrderId!,
    amount,
    amountPaise: amount * 100,
    currency: 'INR',
    name: CHECKOUT_NAME,
    description,
    prefill: {
      ...(payer.name ? { name: payer.name } : {}),
      contact: payer.phone,
      ...(payer.email ? { email: payer.email } : {}),
    },
  };
}

/** The app is back from the checkout: check Razorpay's signature, then apply the payment. */
/** Whose payment it is: an order's, or a boutique's deposit (never both). */
type Owner =
  | { orderId: string; boutiqueId?: never; dressOrderId?: never }
  | { boutiqueId: string; orderId?: never; dressOrderId?: never }
  | { dressOrderId: string; orderId?: never; boutiqueId?: never };

export async function verifyCheckout(owner: Owner, result: CheckoutResult, by: By) {
  const payment = await prisma.payment.findUnique({ where: { gatewayOrderId: result.gatewayOrderId } });
  const mine =
    payment &&
    (owner.orderId ? payment.orderId === owner.orderId : owner.dressOrderId ? payment.dressOrderId === owner.dressOrderId : payment.boutiqueId === owner.boutiqueId && payment.part === 'deposit');
  if (!payment || !mine) throw notFound(Messages.paymentNotFound);
  if (payment.status === 'paid') return { payment, outcome: 'already' as const };
  const driver = driverFor(payment.gateway);
  if (!driver || !driver.verifyCheckout({ orderId: result.gatewayOrderId, paymentId: result.gatewayPaymentId, signature: result.signature })) {
    throw badRequest(Messages.paymentNotVerified, 'payment_not_verified');
  }
  let method = result.via?.trim() || 'Online';
  if (driver.name === 'razorpay') {
    const p = await driver.fetchPayment(result.gatewayPaymentId);
    if (p.orderId && p.orderId !== result.gatewayOrderId) throw badRequest(Messages.paymentNotVerified, 'payment_not_verified');
    if (p.status === 'failed') {
      await failPayment(result.gatewayOrderId, p.error);
      throw badRequest(Messages.paymentNotVerified, 'payment_failed');
    }
    if (p.status === 'authorized') await driver.capture(p.id, p.amountPaise || payment.amount * 100);
    method = paymentMethodLabel(p.method);
  }
  const outcome = await completePayment(payment.id, result.gatewayPaymentId, method, by);
  return { payment, outcome };
}

/**
 * Marks a payment paid and moves the order on. Safe to call twice (signature and webhook). A payment
 * that arrives after the order was cancelled, or a second payment for the same part, is refunded.
 */
export async function completePayment(paymentId: string, gatewayPaymentId: string | null, method: string, by: By): Promise<'applied' | 'already' | 'refunded' | 'soldOut'> {
  const now = new Date();
  const outcome = await prisma.$transaction(async tx => {
    const marked = await tx.payment.updateMany({
      where: { id: paymentId, status: { not: 'paid' } },
      data: { status: 'paid', gatewayPaymentId, method, paidAt: now, failureReason: null },
    });
    if (marked.count === 0) return 'already' as const;
    const p = await tx.payment.findUniqueOrThrow({ where: { id: paymentId } });
    // A dress order: the stock is taken now (or it sold out meanwhile, and the payment goes back).
    if (p.part === 'dress') return placeDressOrder(tx, p.dressOrderId!, method, now);
    if (p.part === 'deposit') {
      // The deposit is paid: the boutique can take new orders again.
      const done = await tx.boutique.updateMany({
        where: { id: p.boutiqueId!, depositStatus: 'due' },
        data: { depositStatus: 'paid', depositPaidOn: now, depositMethod: 'razorpay', depositNote: `Paid in the partner app · ${method}` },
      });
      if (done.count !== 1) return 'orphan' as const;
      announceBoutique(p.boutiqueId!, { type: 'depositPaid', amount: p.amount });
      return 'applied' as const;
    }
    const order = await tx.order.findUniqueOrThrow({ where: { id: p.orderId! }, select: { id: true, status: true, advancePaidAt: true, balancePaidAt: true } });
    if (p.part === 'advance') {
      const next = nextStatus(order.status, { type: 'customerPay' });
      if (!next || order.advancePaidAt) return 'orphan' as const;
      await moveOrder(tx, order, next, by, { advancePaidAt: now, advanceMethod: method });
    } else {
      if (order.status !== 'outForDelivery' || order.balancePaidAt) return 'orphan' as const;
      await tx.order.update({ where: { id: order.id }, data: { balanceMethod: 'online', balancePaidAt: now } });
      liveOrder(order.id);
    }
    return 'applied' as const;
  });
  if (outcome !== 'orphan' && outcome !== 'soldOut') return outcome;
  const payment = await prisma.payment.findUniqueOrThrow({ where: { id: paymentId } });
  const why =
    outcome === 'soldOut' ? 'A dress sold out while the customer paid' : payment.part === 'deposit' ? 'Deposit paid twice or no longer due' : 'Paid after the order was cancelled or already paid';
  await refundPayment(payment, payment.amount, why, null).catch(err => {
    console.error(`[payments] automatic refund of ${paymentId} failed`, err);
  });
  return outcome === 'soldOut' ? 'soldOut' : 'refunded';
}

/** The checkout failed (webhook): only a payment still waiting is marked failed. */
export async function failPayment(gatewayOrderId: string, reason: string | null) {
  await prisma.payment.updateMany({ where: { gatewayOrderId, status: 'created' }, data: { status: 'failed', failureReason: reason?.slice(0, 300) ?? 'Payment failed' } });
}

/** A paid record without a gateway: cash at the door, or something the admin recorded. */
export async function recordOfflinePayment(
  tx: Prisma.TransactionClient,
  order: { id: string },
  part: OrderPart,
  amount: number,
  kind: 'cash' | 'manual',
  method: string,
  adminId: string | null,
) {
  if (amount <= 0) return;
  const already = await tx.payment.findFirst({ where: { orderId: order.id, part, status: 'paid' }, select: { id: true } });
  if (already) return;
  await tx.payment.create({ data: { orderId: order.id, part, amount, gateway: kind, status: 'paid', method, paidAt: new Date(), recordedBy: adminId } });
}

/* ─── Refunds ────────────────────────────────────────────────── */

const test = testGateway();

/** The gateway that took a payment (null: cash or recorded by an admin — refunds are recorded only). */
function driverFor(kind: PaymentGateway): PaymentGatewayDriver | null {
  if (kind === 'test') return test;
  if (kind === 'razorpay') {
    if (gateway.name !== 'razorpay') throw unavailable(Messages.paymentsUnavailable);
    return gateway;
  }
  return null;
}

export type RefundOutcome = { status: 'pending' | 'processed' | 'failed'; amount: number; message: string };

const outcomeMessage = (status: RefundOutcome['status'], amount: number, recorded: boolean) =>
  status === 'failed' ? Messages.refundFailed(amount) : recorded ? Messages.refundRecorded(amount) : status === 'processed' ? Messages.refundDone(amount) : Messages.refundStarted(amount);

/** Holds the amount on the payment and the order, so two refunds at once can't give back too much. */
async function reserve(payment: { id: string; amount: number; orderId: string | null; dressOrderId?: string | null }, amount: number) {
  return prisma.$transaction(async tx => {
    const held = await tx.payment.updateMany({ where: { id: payment.id, status: 'paid', refunded: { lte: payment.amount - amount } }, data: { refunded: { increment: amount } } });
    if (held.count !== 1) return false;
    if (payment.orderId) await tx.order.update({ where: { id: payment.orderId }, data: { refunded: { increment: amount } } });
    if (payment.dressOrderId) await tx.dressOrder.update({ where: { id: payment.dressOrderId }, data: { refunded: { increment: amount } } });
    if (payment.orderId) liveOrder(payment.orderId);
    if (payment.dressOrderId) liveDressOrder(payment.dressOrderId);
    return true;
  });
}

async function release(refund: { id: string; paymentId: string; orderId: string | null; amount: number }, reason: string) {
  await prisma.$transaction(async tx => {
    await tx.refund.update({ where: { id: refund.id }, data: { status: 'failed', failureReason: reason.slice(0, 300) } });
    const p = await tx.payment.update({ where: { id: refund.paymentId }, data: { refunded: { decrement: refund.amount } }, select: { dressOrderId: true } });
    if (refund.orderId) await tx.order.update({ where: { id: refund.orderId }, data: { refunded: { decrement: refund.amount } } });
    if (p.dressOrderId) await tx.dressOrder.update({ where: { id: p.dressOrderId }, data: { refunded: { decrement: refund.amount } } });
    if (refund.orderId) liveOrder(refund.orderId);
    if (p.dressOrderId) liveDressOrder(p.dressOrderId);
  });
}

/** Sends the refund to Razorpay (or records it), and keeps what it said. */
async function sendRefund(
  payment: { id: string; gateway: PaymentGateway; gatewayPaymentId: string | null; orderId: string | null; boutiqueId: string | null; dressOrderId?: string | null },
  refund: { id: string; paymentId: string; orderId: string | null; amount: number },
) {
  const driver = driverFor(payment.gateway);
  if (!driver || !payment.gatewayPaymentId) {
    await prisma.refund.update({ where: { id: refund.id }, data: { status: 'processed', processedAt: new Date(), failureReason: null } });
    return { status: 'processed' as const, recorded: true };
  }
  try {
    const owner: Record<string, string> = payment.orderId ? { orderId: payment.orderId } : payment.dressOrderId ? { dressOrderId: payment.dressOrderId } : { boutiqueId: payment.boutiqueId ?? '' };
    const r = await driver.refund(payment.gatewayPaymentId, refund.amount * 100, { ...owner, refundId: refund.id });
    if (r.status === 'failed') {
      await prisma.refund.update({ where: { id: refund.id }, data: { gatewayRefundId: r.id } });
      await release(refund, 'Razorpay couldn’t complete the refund.');
      return { status: 'failed' as const, recorded: false };
    }
    await prisma.refund.update({ where: { id: refund.id }, data: { gatewayRefundId: r.id, status: r.status, processedAt: r.status === 'processed' ? new Date() : null, failureReason: null } });
    return { status: r.status, recorded: false };
  } catch (err) {
    await release(refund, err instanceof ApiError ? err.message : 'The refund didn’t go through.');
    return { status: 'failed' as const, recorded: false };
  }
}

/** Gives back part or all of a paid payment. */
type Refundable = {
  id: string;
  status: string;
  part: PaymentPart;
  amount: number;
  refunded: number;
  orderId: string | null;
  boutiqueId: string | null;
  dressOrderId?: string | null;
  gateway: PaymentGateway;
  gatewayPaymentId: string | null;
};

/** A deposit given back in full: the boutique's deposit shows as refunded. */
async function markDepositRefunded(payment: Refundable, amount: number) {
  if (payment.part !== 'deposit' || !payment.boutiqueId || payment.refunded + amount < payment.amount) return;
  await prisma.boutique.updateMany({ where: { id: payment.boutiqueId, depositStatus: 'paid' }, data: { depositStatus: 'refunded', depositNote: 'Refunded through Razorpay' } });
}

export async function refundPayment(payment: Refundable, amount: number, reason: string, adminId: string | null): Promise<RefundOutcome> {
  if (payment.status !== 'paid') throw badRequest(Messages.refundNothingPaid, 'not_paid');
  const left = payment.amount - payment.refunded;
  if (amount < 1 || amount > left) throw badRequest(Messages.refundTooMuch(left), 'refund_too_much');
  driverFor(payment.gateway); // a Razorpay payment needs Razorpay switched on
  if (!(await reserve(payment, amount))) {
    const fresh = await prisma.payment.findUniqueOrThrow({ where: { id: payment.id } });
    throw conflict(Messages.refundTooMuch(fresh.amount - fresh.refunded), 'refund_too_much');
  }
  const refund = await prisma.refund.create({ data: { paymentId: payment.id, orderId: payment.orderId, amount, reason: reason.slice(0, 300), byAdminId: adminId } });
  const sent = await sendRefund(payment, refund);
  if (sent.status !== 'failed') await markDepositRefunded(payment, amount);
  return { status: sent.status, amount, message: outcomeMessage(sent.status, amount, sent.recorded) };
}

/** A failed refund, once more. */
export async function retryRefund(refundId: string): Promise<RefundOutcome> {
  const refund = await prisma.refund.findUnique({ where: { id: refundId }, include: { payment: true } });
  if (!refund) throw notFound(Messages.paymentNotFound);
  if (refund.status !== 'failed') throw badRequest(Messages.refundNotFailed, 'refund_not_failed');
  driverFor(refund.payment.gateway);
  if (!(await reserve(refund.payment, refund.amount))) throw conflict(Messages.refundTooMuch(refund.payment.amount - refund.payment.refunded), 'refund_too_much');
  await prisma.refund.update({ where: { id: refund.id }, data: { status: 'pending', failureReason: null } });
  const sent = await sendRefund(refund.payment, refund);
  if (sent.status !== 'failed') await markDepositRefunded({ ...refund.payment, refunded: refund.payment.refunded }, refund.amount);
  return { status: sent.status, amount: refund.amount, message: outcomeMessage(sent.status, refund.amount, sent.recorded) };
}

/**
 * Gives back `amount` across the order's paid payments (advance first). Used when the admin cancels.
 * Returns what didn't go through, so the admin is told.
 */
export async function refundOrder(orderId: string, amount: number, reason: string, adminId: string | null, kind: 'order' | 'dress' = 'order') {
  const payments = await prisma.payment.findMany({ where: { ...(kind === 'dress' ? { dressOrderId: orderId } : { orderId }), status: 'paid' }, orderBy: [{ part: 'asc' }, { paidAt: 'asc' }] });
  let left = amount;
  let failed = 0;
  for (const p of payments) {
    if (left <= 0) break;
    const part = Math.min(left, p.amount - p.refunded);
    if (part <= 0) continue;
    const r = await refundPayment(p, part, reason, adminId);
    if (r.status === 'failed') failed += part;
    left -= part;
  }
  return { refunded: amount - left - failed, failed };
}

/** Rupees still refundable on an order (everything paid and not given back yet). */
export async function refundableOf(orderId: string) {
  const sum = await prisma.payment.aggregate({ where: { orderId, status: 'paid' }, _sum: { amount: true, refunded: true } });
  return (sum._sum.amount ?? 0) - (sum._sum.refunded ?? 0);
}

/* ─── Razorpay webhook ───────────────────────────────────────── */

type WebhookPayment = { id: string; order_id: string | null; status: string; method: string | null; amount: number; error_description?: string | null };
type WebhookRefund = { id: string; payment_id: string; status: string };
type WebhookEvent = { event: string; payload: { payment?: { entity: WebhookPayment }; refund?: { entity: WebhookRefund } } };

/** Razorpay tells us what happened (the final word if the app closed before it could). */
export async function handleWebhook(rawBody: Buffer, signature: string | undefined) {
  if (!gateway.verifyWebhook(rawBody, signature)) throw badRequest('Invalid webhook signature.', 'bad_signature');
  let evt: WebhookEvent;
  try {
    evt = JSON.parse(rawBody.toString('utf8')) as WebhookEvent;
  } catch {
    throw badRequest('Invalid webhook body.', 'bad_body');
  }
  const p = evt.payload?.payment?.entity;
  const r = evt.payload?.refund?.entity;
  switch (evt.event) {
    case 'payment.authorized':
    case 'payment.captured':
    case 'order.paid': {
      if (!p?.order_id) return;
      const payment = await prisma.payment.findUnique({ where: { gatewayOrderId: p.order_id } });
      if (!payment || payment.status === 'paid') return;
      if (p.status === 'authorized' && gateway.name === 'razorpay') await gateway.capture(p.id, p.amount);
      await completePayment(payment.id, p.id, paymentMethodLabel(p.method), { type: 'system' });
      return;
    }
    case 'payment.failed':
      if (p?.order_id) await failPayment(p.order_id, p.error_description ?? null);
      return;
    case 'refund.processed':
      if (r) await prisma.refund.updateMany({ where: { gatewayRefundId: r.id, status: { not: 'processed' } }, data: { status: 'processed', processedAt: new Date() } });
      return;
    case 'refund.failed': {
      if (!r) return;
      const refund = await prisma.refund.findUnique({ where: { gatewayRefundId: r.id } });
      if (refund && refund.status !== 'failed') await release(refund, 'Razorpay couldn’t complete the refund.');
      return;
    }
    default:
      return;
  }
}
