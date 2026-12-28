import { WITHDRAWAL_STATUS_LABELS, type BankAccount, type WalletEntryView, type WalletSummary } from '../contract';
import type { Transaction } from '../types/models';
import { formatINR } from './format';
import { dayLabel, dateTimeLabel } from './orderView';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** One bar of the earnings chart: "Dec" with that month's delivered orders. */
export type WalletMonth = { key: string; month: string; amount: number; commission: number; orders: number };

/** What the Money screen, Home and the delivered screen show about the wallet. */
export type Wallet = {
  balance: number;
  todayEarnings: number;
  monthEarnings: number;
  monthCommission: number;
  monthOrders: number;
  withdrawalsThisWeek: number;
  withdrawalsPerWeek: number;
  /** "Mon, 4 Jan": when this week's count starts again */
  resetsOn: string;
  /** Asked for and not paid yet */
  processing: number;
  months: WalletMonth[];
  bank: BankAccount | null;
};

/** "2026-12" → "Dec" */
export const monthLabel = (key: string) => MONTHS[Number(key.slice(5, 7)) - 1] ?? key;

/** The server's wallet → what the screens show. */
export function toWallet(w: WalletSummary): Wallet {
  return {
    balance: w.balance,
    todayEarnings: w.today.earnings,
    monthEarnings: w.month.earnings,
    monthCommission: w.month.commission,
    monthOrders: w.month.orders,
    withdrawalsThisWeek: w.withdrawalsThisWeek,
    withdrawalsPerWeek: w.withdrawalsPerWeek,
    resetsOn: dayLabel(w.resetsOn),
    processing: w.processing,
    months: w.months.map(m => ({ key: m.month, month: monthLabel(m.month), amount: m.earnings, commission: m.commission, orders: m.orders })),
    bank: w.bank,
  };
}

/** "HDFC ··4417" */
export const bankLine = (b: Pick<BankAccount, 'name' | 'account'> | null) => (b ? `${b.name.split(' ')[0]} ··${b.account.slice(-4)}` : 'your bank');

/** A wallet history row → the transaction row the Money screen lists. */
export function entryToTransaction(e: WalletEntryView): Transaction {
  const day = dateTimeLabel(e.createdAt).split(' · ')[0]!;
  const kind = e.amount < 0 ? 'payout' : 'earning';
  const base = { id: e.id, kind, amount: e.amount } as const;
  switch (e.kind) {
    case 'earning': {
      const o = e.order;
      if (!o) return { ...base, title: 'Order earning', subtitle: day };
      return { ...base, title: `#${o.id} · ${o.customer}`, subtitle: [day, o.title, o.cashKept ? `${formatINR(o.cashKept)} cash collected` : ''].filter(Boolean).join(' · ') };
    }
    case 'withdrawal': {
      const w = e.withdrawal;
      const status = !w ? '' : w.status === 'rejected' ? `Rejected${w.rejectReason ? `: ${w.rejectReason}` : ''}` : WITHDRAWAL_STATUS_LABELS[w.status];
      return { ...base, title: 'Withdrawal', subtitle: [day, w?.id, status].filter(Boolean).join(' · ') };
    }
    case 'withdrawalReturned':
      return { ...base, title: 'Withdrawal returned', subtitle: [day, e.withdrawal?.id, e.note].filter(Boolean).join(' · ') };
    case 'deposit':
      return { ...base, title: 'Security deposit', subtitle: [day, e.note].filter(Boolean).join(' · ') };
    default:
      return { ...base, title: 'From our team', subtitle: [day, e.note].filter(Boolean).join(' · ') };
  }
}
