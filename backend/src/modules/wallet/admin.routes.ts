import { Router, type Request } from 'express';
import { walletCredit, weekStartIst } from '../../contract/index.js';
import { prisma } from '../../db/prisma.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { notFound } from '../../lib/ApiError.js';
import { dateRange, pageArgs, pageMeta, sortBy } from '../../lib/list.js';
import { Messages } from '../../lib/messages.js';
import { ok, page } from '../../lib/respond.js';
import { parse } from '../../lib/validate.js';
import { z } from '../../lib/zod.js';
import { actor, authenticate, requireAccess } from '../../middlewares/auth.js';
import { logActivity } from '../../services/activity.js';
import { bankOf } from './bank.js';
import { adjustBody, commissionParams, entriesParams, payBody, rejectBody, walletListParams, withdrawalIdParam, withdrawalListParams } from './wallet.schemas.js';
import { adjustWallet, entryInclude, entryView, payWithdrawal, rejectWithdrawal, walletSummary, withdrawalInclude, withdrawalView } from './wallet.service.js';

const canView = [authenticate('admin'), requireAccess('money')];
const canPay = [authenticate('admin'), requireAccess('money', 'edit')];
const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`;

/* ─── /api/admin/withdrawals — Money → Withdrawals ───────────── */

export const adminWithdrawalRoutes = Router();

function withdrawalWhere(q: z.output<typeof withdrawalListParams>): Prisma.WithdrawalWhereInput {
  const when = dateRange(q);
  return {
    ...(q.status ? { status: q.status } : {}),
    ...(q.boutiqueId ? { boutiqueId: q.boutiqueId } : {}),
    ...(when ? { requestedAt: when } : {}),
    ...(q.search
      ? { OR: [{ id: { contains: q.search } }, { reference: { contains: q.search } }, { bankAccount: { contains: q.search } }, { boutique: { name: { contains: q.search } } }] }
      : {}),
  };
}

/** ?search=&status=requested|paid|rejected&boutiqueId=&from=&to=&sort= — 15 a page: to pay first, then paid, then rejected (newest first in each). */
adminWithdrawalRoutes.get('/', ...canView, async (req, res) => {
  const q = parse(withdrawalListParams, req.query);
  const where = withdrawalWhere(q);
  const orderBy = q.sort ? sortBy(q.sort, ['requestedAt', 'amount', 'settledAt'], { requestedAt: 'desc' }) : [{ status: 'asc' as const }, { requestedAt: 'desc' as const }];
  const [rows, total] = await Promise.all([prisma.withdrawal.findMany({ where, include: withdrawalInclude, orderBy, ...pageArgs(q) }), prisma.withdrawal.count({ where })]);
  page(res, rows.map(withdrawalView), pageMeta(q, total));
});

adminWithdrawalRoutes.get('/:id', ...canView, async (req, res) => {
  const w = await prisma.withdrawal.findUnique({ where: { id: parse(withdrawalIdParam, req.params.id) }, include: withdrawalInclude });
  if (!w) throw notFound(Messages.withdrawalNotFound);
  ok(res, withdrawalView(w));
});

/** { reference } — paid to the boutique's bank (send the money first). */
adminWithdrawalRoutes.post('/:id/pay', ...canPay, async (req, res) => {
  const id = parse(withdrawalIdParam, req.params.id);
  const { reference } = parse(payBody, req.body);
  const me = actor(req);
  const w = await payWithdrawal(id, reference, me.id);
  await logActivity(me, { action: 'withdrawal.pay', entityType: 'withdrawal', entityId: id, summary: `Paid ${id}: ${rupees(w.amount)} to ${w.boutique.name} (ref ${reference})` });
  ok(res, withdrawalView({ ...w, settledAt: new Date() }), Messages.withdrawalPaid(id, w.amount, w.boutique.name));
});

/** { reason } — the amount goes back into the boutique's wallet; the boutique sees the reason. */
adminWithdrawalRoutes.post('/:id/reject', ...canPay, async (req, res) => {
  const id = parse(withdrawalIdParam, req.params.id);
  const { reason } = parse(rejectBody, req.body);
  const me = actor(req);
  const w = await rejectWithdrawal(id, reason, me.id);
  await logActivity(me, { action: 'withdrawal.reject', entityType: 'withdrawal', entityId: id, summary: `Rejected ${id} of ${w.boutique.name}: ${reason}` });
  ok(res, withdrawalView(w), Messages.withdrawalRejected(id, w.amount));
});

/* ─── /api/admin/wallets — Money → Boutique wallets, and a boutique's Wallet tab ── */

export const adminWalletRoutes = Router();
const boutiqueIdOf = (req: Request) => parse(z.string().min(1).max(40), req.params.boutiqueId);

async function boutiqueOrFail(id: string) {
  const b = await prisma.boutique.findUnique({ where: { id }, select: { id: true, name: true } });
  if (!b) throw notFound(Messages.boutiqueNotFound);
  return b;
}

/** ?search=&balance=owed|negative|zero&sort=-balance — approved boutiques (and blocked ones that had orders), most owed first. */
adminWalletRoutes.get('/', ...canView, async (req, res) => {
  const q = parse(walletListParams, req.query);
  const where: Prisma.BoutiqueWhereInput = {
    approvedAt: { not: null },
    ...(q.balance === 'owed' ? { walletBalance: { gt: 0 } } : q.balance === 'negative' ? { walletBalance: { lt: 0 } } : q.balance === 'zero' ? { walletBalance: 0 } : {}),
    ...(q.search ? { OR: [{ name: { contains: q.search } }, { ownerName: { contains: q.search } }, { area: { contains: q.search } }, { code: { contains: q.search } }] } : {}),
  };
  const sort = q.sort?.replace(/balance/, 'walletBalance');
  const [rows, total] = await Promise.all([
    prisma.boutique.findMany({
      where,
      select: { id: true, name: true, ownerName: true, area: true, walletBalance: true, bankHolder: true, bankName: true, bankAccount: true, bankIfsc: true },
      orderBy: sortBy(sort, ['walletBalance', 'name'], { walletBalance: 'desc' }),
      ...pageArgs(q),
    }),
    prisma.boutique.count({ where }),
  ]);
  const ids = rows.map(r => r.id);
  const [week, open] = await Promise.all([
    prisma.withdrawal.groupBy({ by: ['boutiqueId'], where: { boutiqueId: { in: ids }, status: { in: ['requested', 'paid'] }, requestedAt: { gte: weekStartIst(new Date()) } }, _count: { _all: true } }),
    prisma.withdrawal.groupBy({ by: ['boutiqueId'], where: { boutiqueId: { in: ids }, status: 'requested' }, _sum: { amount: true } }),
  ]);
  const weekOf = new Map(week.map(w => [w.boutiqueId, w._count._all]));
  const openOf = new Map(open.map(w => [w.boutiqueId, w._sum.amount ?? 0]));
  page(
    res,
    rows.map(r => ({
      boutique: { id: r.id, name: r.name, ownerName: r.ownerName, area: r.area },
      balance: r.walletBalance,
      withdrawalsThisWeek: weekOf.get(r.id) ?? 0,
      processing: openOf.get(r.id) ?? 0,
      bank: bankOf(r),
    })),
    pageMeta(q, total),
  );
});

adminWalletRoutes.get('/:boutiqueId', ...canView, async (req, res) => {
  const b = await boutiqueOrFail(boutiqueIdOf(req));
  ok(res, await walletSummary(b.id));
});

/** The boutique's wallet history, 15 a page, newest first. */
adminWalletRoutes.get('/:boutiqueId/entries', ...canView, async (req, res) => {
  const b = await boutiqueOrFail(boutiqueIdOf(req));
  const q = parse(entriesParams, req.query);
  const when = dateRange(q);
  const where: Prisma.WalletEntryWhereInput = { boutiqueId: b.id, ...(q.kind ? { kind: q.kind } : {}), ...(when ? { createdAt: when } : {}) };
  const [rows, total] = await Promise.all([
    prisma.walletEntry.findMany({ where, include: entryInclude, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], ...pageArgs(q) }),
    prisma.walletEntry.count({ where }),
  ]);
  page(res, rows.map(entryView), pageMeta(q, total));
});

/** { amount, note } — + adds to the wallet, − takes off (e.g. cash a boutique kept). */
adminWalletRoutes.post('/:boutiqueId/adjust', ...canPay, async (req, res) => {
  const b = await boutiqueOrFail(boutiqueIdOf(req));
  const { amount, note } = parse(adjustBody, req.body);
  const me = actor(req);
  const entry = await adjustWallet(b.id, amount, note, me.id);
  await logActivity(me, { action: 'wallet.adjust', entityType: 'boutique', entityId: b.id, summary: `${amount > 0 ? 'Added' : 'Took'} ${rupees(Math.abs(amount))} ${amount > 0 ? 'to' : 'from'} ${b.name}’s wallet: ${note}` });
  ok(res, await walletSummary(b.id), Messages.walletAdjusted(b.name, amount, entry.balanceAfter));
});

/* ─── /api/admin/money — the Money cards and the commission report ── */

export const adminMoneyRoutes = Router();

const deliveredWhere = (q: z.output<typeof commissionParams>): Prisma.OrderWhereInput => {
  const when = dateRange(q);
  return {
    status: 'delivered',
    ...(when ? { deliveredAt: when } : {}),
    ...(q.boutiqueId ? { boutiqueId: q.boutiqueId } : {}),
    ...(q.free === 'yes' ? { bookingNo: { not: null }, commissionPct: 0 } : q.free === 'no' ? { commissionPct: { gt: 0 } } : {}),
    ...(q.search ? { OR: [{ id: { contains: q.search } }, { boutique: { name: { contains: q.search } } }, { customer: { name: { contains: q.search } } }] } : {}),
  };
};

/** ?from=&to= — our commission (delivered orders, by delivery day), what the wallets hold and the withdrawals. */
adminMoneyRoutes.get('/summary', ...canView, async (req, res) => {
  const q = parse(commissionParams, req.query);
  const range = dateRange(q);
  const dressWhere = { status: 'delivered' as const, ...(range ? { deliveredAt: range } : {}), ...(q.boutiqueId ? { lines: { some: { boutiqueId: q.boutiqueId } } } : {}) };
  const [orders, free, owed, owing, toPay, paid, dress] = await Promise.all([
    prisma.order.aggregate({ where: deliveredWhere(q), _sum: { commission: true, partnerEarning: true }, _count: { _all: true } }),
    prisma.order.count({ where: { ...deliveredWhere(q), bookingNo: { not: null }, commissionPct: 0 } }),
    prisma.boutique.aggregate({ where: { walletBalance: { gt: 0 } }, _sum: { walletBalance: true } }),
    prisma.boutique.aggregate({ where: { walletBalance: { lt: 0 } }, _sum: { walletBalance: true } }),
    prisma.withdrawal.aggregate({ where: { status: 'requested' }, _sum: { amount: true }, _count: { _all: true } }),
    prisma.withdrawal.aggregate({ where: { status: 'paid' }, _sum: { amount: true }, _count: { _all: true } }),
    prisma.dressOrder.aggregate({ where: dressWhere, _sum: { commission: true, earning: true, total: true }, _count: { _all: true } }),
  ]);
  ok(res, {
    commission: orders._sum.commission ?? 0,
    dressCommission: dress._sum.commission ?? 0,
    dressOrders: dress._count._all,
    dressSales: dress._sum.total ?? 0,
    dressEarnings: dress._sum.earning ?? 0,
    deliveredOrders: orders._count._all,
    partnerEarnings: orders._sum.partnerEarning ?? 0,
    freeBookingOrders: free,
    wallets: owed._sum.walletBalance ?? 0,
    owedByBoutiques: -(owing._sum.walletBalance ?? 0),
    withdrawalsToPay: toPay._sum.amount ?? 0,
    withdrawalsToPayCount: toPay._count._all,
    paidOut: paid._sum.amount ?? 0,
    paidOutCount: paid._count._all,
  });
});

/** ?search=&boutiqueId=&free=yes|no&from=&to=&sort= — delivered orders with the commission we kept, 15 a page, newest first. */
adminMoneyRoutes.get('/commission', ...canView, async (req, res) => {
  const q = parse(commissionParams, req.query);
  const where = deliveredWhere(q);
  const [rows, total] = await Promise.all([
    prisma.order.findMany({
      where,
      select: {
        id: true, deliveredAt: true, bookingNo: true, commissionPct: true, commission: true, partnerEarning: true, balance: true, balanceMethod: true,
        boutique: { select: { id: true, name: true } },
        customer: { select: { id: true, name: true } },
      },
      orderBy: sortBy(q.sort, ['deliveredAt', 'commission', 'partnerEarning'], { deliveredAt: 'desc' }),
      ...pageArgs(q),
    }),
    prisma.order.count({ where }),
  ]);
  page(
    res,
    rows.map(o => ({
      orderId: o.id,
      deliveredAt: o.deliveredAt?.toISOString() ?? null,
      boutique: o.boutique,
      customer: { id: o.customer.id, name: o.customer.name ?? 'Customer' },
      bookingNo: o.bookingNo,
      freeBooking: o.bookingNo !== null && o.commissionPct === 0,
      orderValue: o.partnerEarning + o.commission,
      commissionPct: o.commissionPct,
      commission: o.commission,
      partnerEarning: o.partnerEarning,
      balanceMethod: o.balanceMethod,
      walletCredit: walletCredit({ partnerEarning: o.partnerEarning, balance: o.balance }, o.balanceMethod ?? 'online'),
    })),
    pageMeta(q, total),
  );
});
