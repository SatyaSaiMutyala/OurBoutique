import { dressItemsTitle, istDate, itemsTitle, walletCredit, weekStartIst, type WalletEntryView, type WalletSummary, type WithdrawalView } from '../../contract/index.js';
import { prisma } from '../../db/prisma.js';
import type { Prisma } from '../../generated/prisma/client.js';
import type { WalletEntryKind } from '../../generated/prisma/enums.js';
import { badRequest, conflict, notFound } from '../../lib/ApiError.js';
import { Messages } from '../../lib/messages.js';
import { platformSettings } from '../../services/settings.js';
import { dateLabel } from '../orders/orders.service.js';
import { bankOf } from './bank.js';
import { announceWithdrawal } from '../../services/announce.js';

export { bankOf };

/**
 * Boutique wallets (Phase 6). Every change goes through `moveWallet`, which keeps the balance and
 * writes the history row with the balance after it, in the same transaction. A delivered order adds
 * its earning; a withdrawal takes the money out when the boutique asks, and a rejected one puts it back.
 */

type Tx = Prisma.TransactionClient;
type Db = Tx | typeof prisma;

/** Withdrawal numbers start here: "WD1001". */
export const FIRST_WITHDRAWAL_NUMBER = 1001;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Holds the boutique's row until the transaction ends, so two requests can't both spend the same balance. */
export async function lockBoutique(tx: Tx, boutiqueId: string) {
  await tx.$queryRaw`SELECT id FROM boutiques WHERE id = ${boutiqueId} FOR UPDATE`;
}

/** Adds (or with a minus amount, takes) rupees and records it. */
export async function moveWallet(
  tx: Tx,
  boutiqueId: string,
  kind: WalletEntryKind,
  amount: number,
  extra: { orderId?: string; dressOrderId?: string; withdrawalId?: string; note?: string | null; byAdminId?: string | null; at?: Date } = {},
) {
  const b = await tx.boutique.update({ where: { id: boutiqueId }, data: { walletBalance: { increment: amount } }, select: { walletBalance: true } });
  return tx.walletEntry.create({
    data: { boutiqueId, kind, amount, balanceAfter: b.walletBalance, orderId: extra.orderId ?? null, dressOrderId: extra.dressOrderId ?? null, withdrawalId: extra.withdrawalId ?? null, note: extra.note ?? null, byAdminId: extra.byAdminId ?? null, ...(extra.at ? { createdAt: extra.at } : {}) },
  });
}

/** A delivered order's earning, once (a cash balance the boutique kept is taken off; it can be below 0). */
export async function creditDelivery(
  tx: Tx,
  order: { id: string; boutiqueId: string; partnerEarning: number; balance: number; balanceMethod: 'online' | 'cash' | null },
  at?: Date,
) {
  const already = await tx.walletEntry.findUnique({ where: { orderId: order.id }, select: { id: true } });
  if (already) return null;
  const amount = walletCredit({ partnerEarning: order.partnerEarning, balance: order.balance }, order.balanceMethod ?? 'online');
  return moveWallet(tx, order.boutiqueId, 'earning', amount, { orderId: order.id, at });
}

/* ─── Views ──────────────────────────────────────────────────── */


export const withdrawalInclude = { boutique: { select: { id: true, name: true } } } satisfies Prisma.WithdrawalInclude;
type WithdrawalRow = Prisma.WithdrawalGetPayload<{ include: typeof withdrawalInclude }>;

export function withdrawalView(w: WithdrawalRow): WithdrawalView {
  return {
    id: w.id,
    boutique: w.boutique,
    amount: w.amount,
    status: w.status,
    bank: { holder: w.bankHolder, name: w.bankName, account: w.bankAccount, ifsc: w.bankIfsc },
    reference: w.reference,
    rejectReason: w.rejectReason,
    requestedAt: w.requestedAt.toISOString(),
    settledAt: w.settledAt?.toISOString() ?? null,
  };
}

export const entryInclude = {
  order: { select: { id: true, partnerEarning: true, commission: true, balance: true, balanceMethod: true, customer: { select: { name: true } }, items: { select: { name: true } } } },
  dressOrder: { select: { id: true, customer: { select: { name: true } }, lines: { select: { boutiqueId: true, name: true, qty: true, price: true, vendorPrice: true } } } },
  withdrawal: { select: { id: true, status: true, reference: true, rejectReason: true } },
} satisfies Prisma.WalletEntryInclude;
type EntryRow = Prisma.WalletEntryGetPayload<{ include: typeof entryInclude }>;

/** A dress order's part for this boutique (its own pieces). */
function dressPartOf(e: EntryRow): WalletEntryView['order'] {
  const d = e.dressOrder;
  if (!d) return null;
  const mine = d.lines.filter(l => l.boutiqueId === e.boutiqueId);
  const value = mine.reduce((t, l) => t + l.price * l.qty, 0);
  const earning = mine.reduce((t, l) => t + l.vendorPrice * l.qty, 0);
  return { id: d.id, title: dressItemsTitle(mine), customer: d.customer.name ?? 'Customer', orderValue: value, commission: value - earning, cashKept: 0 };
}

export function entryView(e: EntryRow): WalletEntryView {
  const o = e.order;
  return {
    id: e.id,
    kind: e.kind,
    amount: e.amount,
    balanceAfter: e.balanceAfter,
    order: o
      ? {
          id: o.id,
          title: itemsTitle(o.items),
          customer: o.customer.name ?? 'Customer',
          orderValue: o.partnerEarning + o.commission,
          commission: o.commission,
          cashKept: o.balanceMethod === 'cash' ? o.balance : 0,
        }
      : dressPartOf(e),
    withdrawal: e.withdrawal,
    note: e.note,
    createdAt: e.createdAt.toISOString(),
  };
}

/** Withdrawals that count towards this week's limit (rejected ones don't). */
export function withdrawalsThisWeek(db: Db, boutiqueId: string, now = new Date()) {
  return db.withdrawal.count({ where: { boutiqueId, status: { in: ['requested', 'paid'] }, requestedAt: { gte: weekStartIst(now) } } });
}
/** Next Monday (India), YYYY-MM-DD. */
export const resetsOn = (now = new Date()) => istDate(new Date(weekStartIst(now).getTime() + 7 * DAY_MS));

/** "2026-12" for the 6 months up to `now`'s month (India), oldest first. */
function lastMonths(now: Date, count = 6) {
  const [y, m] = istDate(now).split('-').map(Number) as [number, number];
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(Date.UTC(y, m - 1 - (count - 1 - i), 1));
    return d.toISOString().slice(0, 7);
  });
}

/** The partner app's Money screen. */
export async function walletSummary(boutiqueId: string, now = new Date()): Promise<WalletSummary> {
  const months = lastMonths(now);
  const since = new Date(`${months[0]}-01T00:00:00+05:30`);
  const [b, settings, used, processing, delivered, dressLines] = await Promise.all([
    prisma.boutique.findUniqueOrThrow({ where: { id: boutiqueId }, select: { walletBalance: true, bankHolder: true, bankName: true, bankAccount: true, bankIfsc: true } }),
    platformSettings(),
    withdrawalsThisWeek(prisma, boutiqueId, now),
    prisma.withdrawal.aggregate({ where: { boutiqueId, status: 'requested' }, _sum: { amount: true } }),
    prisma.order.findMany({ where: { boutiqueId, status: 'delivered', deliveredAt: { gte: since } }, select: { deliveredAt: true, partnerEarning: true, commission: true } }),
    // Dress sales count too: this boutique's pieces of each delivered dress order.
    prisma.dressOrderLine.findMany({ where: { boutiqueId, order: { status: 'delivered', deliveredAt: { gte: since } } }, select: { orderId: true, qty: true, price: true, vendorPrice: true, order: { select: { deliveredAt: true } } } }),
  ]);
  const dressSales = new Map<string, { deliveredAt: Date | null; partnerEarning: number; commission: number }>();
  for (const l of dressLines) {
    const had = dressSales.get(l.orderId) ?? { deliveredAt: l.order.deliveredAt, partnerEarning: 0, commission: 0 };
    had.partnerEarning += l.vendorPrice * l.qty;
    had.commission += (l.price - l.vendorPrice) * l.qty;
    dressSales.set(l.orderId, had);
  }
  delivered.push(...dressSales.values());
  const today = istDate(now);
  const byMonth = new Map(months.map(m => [m, { month: m, earnings: 0, commission: 0, orders: 0 }]));
  const day = { earnings: 0, orders: 0 };
  for (const o of delivered) {
    const date = istDate(o.deliveredAt!);
    const m = byMonth.get(date.slice(0, 7));
    if (m) {
      m.earnings += o.partnerEarning;
      m.commission += o.commission;
      m.orders += 1;
    }
    if (date === today) {
      day.earnings += o.partnerEarning;
      day.orders += 1;
    }
  }
  const list = [...byMonth.values()];
  const current = list[list.length - 1]!;
  return {
    balance: b.walletBalance,
    withdrawalsThisWeek: used,
    withdrawalsPerWeek: settings.withdrawalsPerWeek,
    resetsOn: resetsOn(now),
    processing: processing._sum.amount ?? 0,
    bank: bankOf(b),
    today: day,
    month: { earnings: current.earnings, commission: current.commission, orders: current.orders },
    months: list,
  };
}

/* ─── Withdrawals ────────────────────────────────────────────── */

export async function nextWithdrawalNumber(tx: Tx) {
  const last = await tx.withdrawal.aggregate({ _max: { number: true } });
  return Math.max(FIRST_WITHDRAWAL_NUMBER, (last._max.number ?? 0) + 1);
}

/** The boutique asks for `amount` (default: everything) in its bank. The money leaves the wallet now. */
export async function requestWithdrawal(boutiqueId: string, amount: number | undefined, now = new Date()) {
  const settings = await platformSettings();
  for (let attempt = 0; ; attempt++) {
    try {
      return await prisma.$transaction(async tx => {
        await lockBoutique(tx, boutiqueId);
        const b = await tx.boutique.findUniqueOrThrow({ where: { id: boutiqueId }, select: { walletBalance: true, bankHolder: true, bankName: true, bankAccount: true, bankIfsc: true } });
        if (b.walletBalance <= 0) throw badRequest(Messages.walletEmpty, 'wallet_empty');
        const bank = bankOf(b);
        if (!bank) throw badRequest(Messages.withdrawNeedsBank, 'bank_missing');
        const used = await withdrawalsThisWeek(tx, boutiqueId, now);
        if (used >= settings.withdrawalsPerWeek) throw badRequest(Messages.withdrawLimit(settings.withdrawalsPerWeek, dateLabel(resetsOn(now))), 'withdraw_limit');
        const want = amount ?? b.walletBalance;
        if (want > b.walletBalance) throw badRequest(Messages.withdrawTooMuch(b.walletBalance), 'withdraw_too_much');
        const number = await nextWithdrawalNumber(tx);
        const w = await tx.withdrawal.create({
          data: { id: `WD${number}`, number, boutiqueId, amount: want, bankHolder: bank.holder, bankName: bank.name, bankAccount: bank.account, bankIfsc: bank.ifsc, requestedAt: now },
          include: withdrawalInclude,
        });
        await moveWallet(tx, boutiqueId, 'withdrawal', -want, { withdrawalId: w.id });
        announceWithdrawal(w.id, 'requested');
        return w;
      });
    } catch (err) {
      // Two boutiques asking at the same moment can't take the same number: try the next one.
      if ((err as { code?: string }).code !== 'P2002' || attempt >= 4) throw err;
    }
  }
}

async function findWithdrawal(id: string) {
  const w = await prisma.withdrawal.findUnique({ where: { id }, include: withdrawalInclude });
  if (!w) throw notFound(Messages.withdrawalNotFound);
  return w;
}

/** Paid to the bank: only the reference is recorded (the money left the wallet already). */
export async function payWithdrawal(id: string, reference: string, adminId: string) {
  const w = await findWithdrawal(id);
  const moved = await prisma.withdrawal.updateMany({ where: { id, status: 'requested' }, data: { status: 'paid', reference, byAdminId: adminId, settledAt: new Date() } });
  if (!moved.count) throw conflict(Messages.withdrawalSettled, 'withdrawal_settled');
  announceWithdrawal(id, 'paid');
  return { ...w, status: 'paid' as const, reference };
}

/** Rejected: the amount goes back into the wallet. */
export async function rejectWithdrawal(id: string, reason: string, adminId: string) {
  const w = await findWithdrawal(id);
  await prisma.$transaction(async tx => {
    const moved = await tx.withdrawal.updateMany({ where: { id, status: 'requested' }, data: { status: 'rejected', rejectReason: reason, byAdminId: adminId, settledAt: new Date() } });
    if (!moved.count) throw conflict(Messages.withdrawalSettled, 'withdrawal_settled');
    await moveWallet(tx, w.boutiqueId, 'withdrawalReturned', w.amount, { withdrawalId: id, note: reason, byAdminId: adminId });
  });
  announceWithdrawal(id, 'rejected');
  return findWithdrawal(id);
}

/** The admin adds or takes money (with a note the boutique sees in its history). */
export async function adjustWallet(boutiqueId: string, amount: number, note: string, adminId: string) {
  return prisma.$transaction(async tx => {
    await lockBoutique(tx, boutiqueId);
    return moveWallet(tx, boutiqueId, 'adjustment', amount, { note, byAdminId: adminId });
  });
}
