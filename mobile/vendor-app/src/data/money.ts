import { PLATFORM_SETTINGS } from '../contract';
import type { Transaction } from '../types/models';

/** Platform commission taken from each order value (cross-app contract). */
export { COMMISSION_RATE } from '../contract';

/** Partner wallet snapshot (dummy). Delivered orders add to it at runtime. */
export const walletSeed = {
  balance: 12400,
  todayEarnings: 2850,
  monthEarnings: 40970,
  monthCommission: 7230,
  monthOrders: 32,
  /** Withdrawals made this week (Mon–Sun); the admin sets how many are allowed. */
  withdrawalsThisWeek: 1,
  /** Limit from the admin's settings. */
  withdrawalsPerWeek: PLATFORM_SETTINGS.withdrawalsPerWeek,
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

/** Recent transactions, newest first. Earnings equal `walletCreditOf` the order (checked in __tests__/contract.test.ts). */
export const seedTransactions: Transaction[] = [
  { id: 't-mb1014', kind: 'earning', title: '#MB1014 · Anitha R', subtitle: 'Fri, 28 Nov · Kurthi Set', amount: 1530 },
  { id: 't-payout-1dec', kind: 'payout', title: 'Withdrawal', subtitle: 'Mon, 1 Dec · to HDFC', amount: -9850 },
  { id: 't-mb1011', kind: 'earning', title: '#MB1011 · Sneha Reddy', subtitle: 'Thu, 27 Nov · Gown · ₹1,140 cash collected', amount: 560 },
  { id: 't-mb1008', kind: 'earning', title: '#MB1008 · Divya K', subtitle: 'Tue, 25 Nov · Blouse × 2', amount: 1275 },
];
