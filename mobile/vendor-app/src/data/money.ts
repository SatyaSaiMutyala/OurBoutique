import { PLATFORM_SETTINGS, type BankAccount } from '../contract';
import type { Transaction } from '../types/models';
import type { Wallet } from '../utils/walletView';

/** Platform commission taken from each order value (cross-app contract; the admin's current %). */
export { COMMISSION_RATE } from '../contract';

/** How many withdrawals a week the admin allows (admin → Settings), read at use time. */
export const withdrawalsPerWeek = () => PLATFORM_SETTINGS.withdrawalsPerWeek;

/** Partner wallet snapshot (dummy). Delivered orders add to it at runtime. */
export const walletSeed = {
  balance: 12400,
  todayEarnings: 2850,
  monthEarnings: 40970,
  monthCommission: 7230,
  monthOrders: 32,
  /** Withdrawals made this week (Mon–Sun); the admin sets how many are allowed. */
  withdrawalsThisWeek: 1,
  /** When this week's count starts again. */
  resetsOn: 'Mon, 8 Dec',
};

/** Monthly earnings for the bar chart (₹). */
export const monthlyEarnings = [
  { month: 'Jul', amount: 24800 },
  { month: 'Aug', amount: 28600 },
  { month: 'Sep', amount: 31200 },
  { month: 'Oct', amount: 35900 },
  { month: 'Nov', amount: 33400 },
  { month: 'Dec', amount: 40970 },
];

/** The sample wallet before login (and in the UI tests): past months' commission is the platform cut. */
export function sampleWallet(bank: BankAccount | null): Wallet {
  const rate = PLATFORM_SETTINGS.commissionPct / 100;
  const perOrder = walletSeed.monthEarnings / walletSeed.monthOrders;
  return {
    ...walletSeed,
    withdrawalsPerWeek: PLATFORM_SETTINGS.withdrawalsPerWeek,
    processing: 0,
    bank,
    months: monthlyEarnings.map((m, i) =>
      i === monthlyEarnings.length - 1
        ? { key: m.month, month: m.month, amount: walletSeed.monthEarnings, commission: walletSeed.monthCommission, orders: walletSeed.monthOrders }
        : { key: m.month, month: m.month, amount: m.amount, commission: Math.round((m.amount * rate) / (1 - rate)), orders: Math.round(m.amount / perOrder) },
    ),
  };
}

/** Recent transactions, newest first. Earnings equal `walletCreditOf` the order (checked in __tests__/contract.test.ts). */
export const seedTransactions: Transaction[] = [
  { id: 't-mb1014', kind: 'earning', title: '#MB1014 · Anitha R', subtitle: 'Fri, 28 Nov · Kurthi Set', amount: 1530 },
  { id: 't-payout-1dec', kind: 'payout', title: 'Withdrawal', subtitle: 'Mon, 1 Dec · to HDFC', amount: -9850 },
  { id: 't-mb1011', kind: 'earning', title: '#MB1011 · Sneha Reddy', subtitle: 'Thu, 27 Nov · Gown · ₹1,140 cash collected', amount: 560 },
  { id: 't-mb1008', kind: 'earning', title: '#MB1008 · Divya K', subtitle: 'Tue, 25 Nov · Blouse × 2', amount: 1275 },
];
