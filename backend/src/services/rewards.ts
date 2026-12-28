import { randomInt } from 'node:crypto';
import type { RewardsView } from '../contract/index.js';
import { prisma } from '../db/prisma.js';
import type { Prisma } from '../generated/prisma/client.js';
import type { RewardEntryKind } from '../generated/prisma/enums.js';
import { afterResponse } from './afterResponse.js';
import { notify } from './notify.js';
import { platformSettings } from './settings.js';

/**
 * The customer's rewards (Phase 9). Her balance comes off the stitching of her next booking by itself;
 * it fills from scratch cards (one per delivered order she rates) and referral rewards (a friend's first
 * order delivered). Every move is a reward_entries row with the balance after it, made while her row
 * is locked, so two bookings can't both spend the same rupees.
 */
type Tx = Prisma.TransactionClient;

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export async function lockCustomer(tx: Tx, customerId: string) {
  await tx.$queryRaw`SELECT id FROM customers WHERE id = ${customerId} FOR UPDATE`;
}

/** Adds (or with a minus amount, takes) rewards and records it; returns the new balance. */
export async function moveRewards(tx: Tx, customerId: string, kind: RewardEntryKind, amount: number, opts: { orderId?: string | null; note?: string | null } = {}) {
  await lockCustomer(tx, customerId);
  const c = await tx.customer.update({ where: { id: customerId }, data: { rewardsBalance: { increment: amount } }, select: { rewardsBalance: true } });
  await tx.rewardEntry.create({ data: { customerId, kind, amount, balanceAfter: c.rewardsBalance, orderId: opts.orderId ?? null, note: opts.note ?? null } });
  return c.rewardsBalance;
}

/** A scratch card for a delivered order she rated (once per order): ₹scratchMin–₹scratchMax. */
export async function giveScratchCard(tx: Tx, customerId: string, orderId: string) {
  const exists = await tx.scratchCard.findUnique({ where: { orderId }, select: { id: true } });
  if (exists) return;
  const { scratchMin, scratchMax } = await platformSettings();
  const lo = Math.min(scratchMin, scratchMax);
  const hi = Math.max(scratchMin, scratchMax);
  await tx.scratchCard.create({ data: { customerId, orderId, amount: lo === hi ? lo : randomInt(lo, hi + 1) } });
}

/**
 * Status hooks (called from moveOrder in the same transaction):
 *  • cancelled / rejected → the rewards the booking used go back to her balance;
 *  • delivered → the friend whose referral code she booked with gets the referral reward.
 */
export async function rewardsOnMove(tx: Tx, orderId: string, next: string) {
  if (next !== 'cancelled' && next !== 'rejected' && next !== 'delivered') return;
  const o = await tx.order.findUniqueOrThrow({ where: { id: orderId }, select: { customerId: true, rewardsUsed: true, referrerId: true } });
  if (next === 'delivered') {
    if (!o.referrerId) return;
    const friend = await tx.customer.findUnique({ where: { id: o.referrerId }, select: { id: true, status: true } });
    if (!friend || friend.status !== 'active') return;
    const done = await tx.rewardEntry.findFirst({ where: { customerId: friend.id, kind: 'referral', orderId }, select: { id: true } });
    if (done) return;
    const { referralReward } = await platformSettings();
    if (referralReward <= 0) return;
    await moveRewards(tx, friend.id, 'referral', referralReward, { orderId, note: 'A friend’s first order was delivered' });
    afterResponse(() =>
      notify([{ type: 'customer', id: friend.id }], {
        title: `${inr(referralReward)} referral reward`,
        body: 'A friend’s first order was delivered · it comes off your next booking.',
        data: { kind: 'broadcast' },
      }),
    );
    return;
  }
  if (o.rewardsUsed > 0) {
    await moveRewards(tx, o.customerId, 'returned', o.rewardsUsed, { orderId, note: 'Booking cancelled' });
    await tx.order.update({ where: { id: orderId }, data: { rewardsUsed: 0 } });
  }
}

/** Rewards page: balance, cards (amount hidden until scratched), referral code and count. */
export async function rewardsView(customerId: string): Promise<RewardsView> {
  const [c, cards, won, referrals, settings, entries] = await Promise.all([
    prisma.customer.findUniqueOrThrow({ where: { id: customerId }, select: { rewardsBalance: true, referralCode: true } }),
    prisma.scratchCard.findMany({ where: { customerId }, orderBy: { createdAt: 'desc' }, take: 50 }),
    prisma.rewardEntry.aggregate({ where: { customerId, kind: { in: ['scratch', 'referral'] } }, _sum: { amount: true } }),
    prisma.rewardEntry.count({ where: { customerId, kind: 'referral' } }),
    platformSettings(),
    prisma.rewardEntry.findMany({ where: { customerId }, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: 20 }),
  ]);
  return {
    balance: c.rewardsBalance,
    totalWon: won._sum.amount ?? 0,
    cards: cards.map(k => ({ id: k.id, orderId: k.orderId, amount: k.scratchedAt ? k.amount : 0, scratched: !!k.scratchedAt, createdAt: k.createdAt.toISOString() })),
    referralCode: c.referralCode,
    referralReward: settings.referralReward,
    referrals,
    entries: entries.map(e => ({ id: e.id, kind: e.kind, amount: e.amount, orderId: e.orderId, note: e.note, createdAt: e.createdAt.toISOString() })),
  };
}
