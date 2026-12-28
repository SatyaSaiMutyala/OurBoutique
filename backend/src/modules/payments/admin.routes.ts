import { Router, type Request } from 'express';
import { prisma } from '../../db/prisma.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { notFound } from '../../lib/ApiError.js';
import { dateRange, listQuery, pageArgs, pageMeta, sortBy } from '../../lib/list.js';
import { Messages } from '../../lib/messages.js';
import { ok, page } from '../../lib/respond.js';
import { parse } from '../../lib/validate.js';
import { z } from '../../lib/zod.js';
import { actor, authenticate, requireAccess } from '../../middlewares/auth.js';
import { logActivity } from '../../services/activity.js';
import { gateway } from '../../services/payments/index.js';
import { paymentInclude, paymentView, refundPayment, retryRefund } from './payments.service.js';

/** /api/admin/payments — admin panel → Money → Payments. Everyone can look; refunds need money.manage. */
export const adminPaymentRoutes = Router();
const canView = [authenticate('admin'), requireAccess('money')];
const canRefund = [authenticate('admin'), requireAccess('money', 'edit')];

const blank = (v: unknown) => (v === '' ? undefined : v);
const listParams = listQuery.extend({
  part: z.preprocess(blank, z.enum(['advance', 'balance', 'deposit', 'dress']).optional()),
  /** online = Razorpay / test / recorded by an admin · cash = collected at the door */
  method: z.preprocess(blank, z.enum(['online', 'cash']).optional()),
  status: z.preprocess(blank, z.enum(['paid', 'created', 'failed', 'refunded']).optional()),
  orderId: z.preprocess(blank, z.string().max(12).optional()),
});
const refundBody = z
  .object({
    amount: z.number({ error: 'Enter the amount to refund.' }).int('Enter whole rupees.').min(1, 'Enter the amount to refund.').max(1_000_000),
    reason: z.string({ error: 'Please give a reason.' }).trim().min(3, 'Please give a reason.').max(300),
  })
  .strict();
const idParam = z.string().min(1).max(40);

const withOrder = {
  ...paymentInclude,
  order: { select: { customer: { select: { id: true, name: true } }, boutique: { select: { id: true, name: true } } } },
  boutique: { select: { id: true, name: true } },
  dressOrder: { select: { customer: { select: { id: true, name: true } } } },
} satisfies Prisma.PaymentInclude;
type Row = Prisma.PaymentGetPayload<{ include: typeof withOrder }>;
/** An order's payment names its customer and boutique; a security deposit only its boutique; a dress order its customer. */
const view = (p: Row) =>
  paymentView(p, {
    ...(p.order ? { customer: { id: p.order.customer.id, name: p.order.customer.name ?? 'Customer' } } : {}),
    ...(p.dressOrder ? { customer: { id: p.dressOrder.customer.id, name: p.dressOrder.customer.name ?? 'Customer' } } : {}),
    ...(p.order ? { boutique: p.order.boutique } : p.boutique ? { boutique: p.boutique } : {}),
  });

function where(q: z.output<typeof listParams>): Prisma.PaymentWhereInput {
  const when = dateRange(q);
  return {
    ...(q.part ? { part: q.part } : {}),
    ...(q.method === 'cash' ? { gateway: 'cash' } : q.method === 'online' ? { gateway: { not: 'cash' } } : {}),
    ...(q.status === 'refunded' ? { refunded: { gt: 0 } } : q.status ? { status: q.status } : {}),
    ...(q.orderId ? (q.orderId.toUpperCase().startsWith('SO') ? { dressOrderId: q.orderId.toUpperCase() } : { orderId: q.orderId }) : {}),
    ...(when ? { createdAt: when } : {}),
    ...(q.search
      ? {
          OR: [
            { orderId: { contains: q.search } },
            { dressOrderId: { contains: q.search } },
            { dressOrder: { customer: { name: { contains: q.search } } } },
            { gatewayPaymentId: { contains: q.search } },
            { method: { contains: q.search } },
            { order: { customer: { name: { contains: q.search } } } },
            { order: { boutique: { name: { contains: q.search } } } },
            { boutique: { name: { contains: q.search } } },
          ],
        }
      : {}),
  };
}

/** ?search=&part=advance|balance&method=online|cash&status=paid|created|failed|refunded&orderId=&from=&to=&sort= — 15 a page, newest first. */
adminPaymentRoutes.get('/', ...canView, async (req, res) => {
  const q = parse(listParams, req.query);
  const w = where(q);
  const [rows, total] = await Promise.all([
    prisma.payment.findMany({ where: w, include: withOrder, orderBy: sortBy(q.sort, ['createdAt', 'amount', 'paidAt'], { createdAt: 'desc' }), ...pageArgs(q) }),
    prisma.payment.count({ where: w }),
  ]);
  page(res, rows.map(view), pageMeta(q, total));
});

/**
 * The Money overview cards: what came in online and in cash, and what went back (?from=&to=).
 * `gateway` says whether Razorpay is on ("razorpay") or the local test mode ("test").
 */
adminPaymentRoutes.get('/summary', ...canView, async (req, res) => {
  const q = parse(listQuery.pick({ from: true, to: true }), req.query);
  const when = dateRange(q);
  const paid = { status: 'paid' as const, ...(when ? { paidAt: when } : {}) };
  const [online, cash, processed, pending, failed, waiting] = await Promise.all([
    prisma.payment.aggregate({ where: { ...paid, gateway: { not: 'cash' } }, _sum: { amount: true }, _count: true }),
    prisma.payment.aggregate({ where: { ...paid, gateway: 'cash' }, _sum: { amount: true }, _count: true }),
    prisma.refund.aggregate({ where: { status: 'processed', ...(when ? { createdAt: when } : {}) }, _sum: { amount: true } }),
    prisma.refund.aggregate({ where: { status: 'pending', ...(when ? { createdAt: when } : {}) }, _sum: { amount: true }, _count: true }),
    prisma.refund.count({ where: { status: 'failed' } }),
    prisma.payment.count({ where: { status: 'created', ...(when ? { createdAt: when } : {}) } }),
  ]);
  ok(res, {
    gateway: gateway.name,
    online: online._sum.amount ?? 0,
    onlineCount: online._count,
    cash: cash._sum.amount ?? 0,
    cashCount: cash._count,
    refunded: processed._sum.amount ?? 0,
    refundsPending: pending._sum.amount ?? 0,
    refundsPendingCount: pending._count,
    refundsFailed: failed,
    checkoutsOpen: waiting,
  });
});

adminPaymentRoutes.get('/:id', ...canView, async (req, res) => {
  const p = await prisma.payment.findUnique({ where: { id: parse(idParam, req.params.id) }, include: withOrder });
  if (!p) throw notFound(Messages.paymentNotFound);
  ok(res, view(p));
});

const load = async (id: string) => {
  const p = await prisma.payment.findUnique({ where: { id }, include: withOrder });
  if (!p) throw notFound(Messages.paymentNotFound);
  return p;
};

/** Gives back part or all of a payment through Razorpay (cash and recorded payments: recorded only). */
adminPaymentRoutes.post('/:id/refund', ...canRefund, async (req: Request, res) => {
  const { amount, reason } = parse(refundBody, req.body);
  const p = await load(parse(idParam, req.params.id));
  const r = await refundPayment(p, amount, reason, actor(req).id);
  await logActivity(actor(req), { action: 'payment.refund', entityType: p.orderId ? 'order' : p.dressOrderId ? 'dressOrder' : 'boutique', entityId: p.orderId ?? p.dressOrderId ?? p.boutiqueId ?? undefined, summary: `${r.message} (${p.orderId ?? p.dressOrderId ?? p.boutique?.name ?? 'deposit'})` });
  ok(res, view(await load(p.id)), r.message);
});

/** /api/admin/refunds/:id/retry — a refund that didn't go through, once more. */
export const adminRefundRoutes = Router();
adminRefundRoutes.post('/:id/retry', ...canRefund, async (req: Request, res) => {
  const refund = await prisma.refund.findUnique({ where: { id: parse(idParam, req.params.id) }, select: { paymentId: true, orderId: true } });
  if (!refund) throw notFound(Messages.paymentNotFound);
  const r = await retryRefund(parse(idParam, req.params.id));
  await logActivity(actor(req), { action: 'payment.refundRetry', entityType: refund.orderId ? 'order' : 'boutique', entityId: refund.orderId ?? undefined, summary: `${r.message} (${refund.orderId ?? 'deposit'})` });
  ok(res, view(await load(refund.paymentId)), r.message);
});
