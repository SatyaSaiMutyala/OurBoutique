/* GENERATED from shared/contract — do not edit here. Run `node scripts/sync-contract.mjs`. */
/**
 * WALLETS AND WITHDRAWALS (Phase 6). When a tailoring order is delivered the boutique's wallet gets its
 * earning (`walletCredit`: the cash balance it kept is taken off). The boutique asks for its wallet in
 * the bank up to the admin's `withdrawalsPerWeek` times a week (Monday to Sunday, India time); the
 * money leaves the wallet when it asks. An admin pays it (with the bank reference) or rejects it, and
 * a rejected withdrawal goes back into the wallet.
 */

export type WalletEntryKind = 'earning' | 'withdrawal' | 'withdrawalReturned' | 'deposit' | 'adjustment';
export type WithdrawalStatus = 'requested' | 'paid' | 'rejected';

export const WITHDRAWAL_STATUS_LABELS: Record<WithdrawalStatus, string> = {
  requested: 'Processing',
  paid: 'Paid',
  rejected: 'Rejected',
};

export const WALLET_ENTRY_LABELS: Record<WalletEntryKind, string> = {
  earning: 'Order earning',
  withdrawal: 'Withdrawal',
  withdrawalReturned: 'Withdrawal returned',
  deposit: 'Security deposit',
  adjustment: 'Adjustment by our team',
};

export type BankAccount = {
  /** Name on the account */
  holder: string;
  /** "HDFC Bank" */
  name: string;
  /** 9–18 digits */
  account: string;
  /** "HDFC0001234" */
  ifsc: string;
};

/** 9–18 digits. */
export const BANK_ACCOUNT_PATTERN = /^\d{9,18}$/;
/** 4 letters, 0, then 6 letters or digits: "HDFC0001234". */
export const IFSC_PATTERN = /^[A-Z]{4}0[A-Z0-9]{6}$/;

/** "HDFC ··4417" */
export const bankShort = (b: Pick<BankAccount, 'name' | 'account'>) => `${b.name.split(' ')[0]} ··${b.account.slice(-4)}`;

export type WithdrawalView = {
  /** "WD1001" */
  id: string;
  boutique: { id: string; name: string };
  amount: number;
  status: WithdrawalStatus;
  /** The account as it was when asked (the admin sees all of it; the partner the last 4 digits). */
  bank: BankAccount;
  /** Bank reference (UTR) once paid */
  reference: string | null;
  rejectReason: string | null;
  requestedAt: string;
  settledAt: string | null;
};

export type WalletEntryView = {
  id: string;
  kind: WalletEntryKind;
  /** + into the wallet, − out of it */
  amount: number;
  balanceAfter: number;
  /** The delivered order of an earning */
  order: { id: string; title: string; customer: string; orderValue: number; commission: number; cashKept: number } | null;
  withdrawal: { id: string; status: WithdrawalStatus; reference: string | null; rejectReason: string | null } | null;
  note: string | null;
  createdAt: string;
};

/** The partner app's Money screen (GET /partner/wallet); the admin sees the same per boutique. */
export type WalletSummary = {
  balance: number;
  /** Withdrawals asked for this week (rejected ones don't count) and how many the admin allows. */
  withdrawalsThisWeek: number;
  withdrawalsPerWeek: number;
  /** YYYY-MM-DD (India): next Monday, when the count starts again. */
  resetsOn: string;
  /** Asked for and not paid yet. */
  processing: number;
  bank: BankAccount | null;
  /** Delivered orders, by delivery day (India): earning = order value − commission. */
  today: { earnings: number; orders: number };
  month: { earnings: number; commission: number; orders: number };
  /** The last 6 months, oldest first: "2026-12" */
  months: Array<{ month: string; earnings: number; commission: number; orders: number }>;
};

const IST_MS = 5.5 * 60 * 60 * 1000;
/** YYYY-MM-DD in India for an instant. */
export const istDate = (at: Date) => new Date(at.getTime() + IST_MS).toISOString().slice(0, 10);

/** Monday 00:00 India time of the week `at` is in (the weekly withdrawal count starts there). */
export function weekStartIst(at: Date): Date {
  const ist = new Date(at.getTime() + IST_MS);
  const day = (ist.getUTCDay() + 6) % 7; // Monday = 0
  const monday = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate() - day);
  return new Date(monday - IST_MS);
}

/** Why the boutique can't withdraw now, or null. */
export function withdrawBlock(w: Pick<WalletSummary, 'balance' | 'withdrawalsThisWeek' | 'withdrawalsPerWeek' | 'bank'>): 'empty' | 'limit' | 'noBank' | null {
  if (w.balance <= 0) return 'empty';
  if (!w.bank) return 'noBank';
  if (w.withdrawalsThisWeek >= w.withdrawalsPerWeek) return 'limit';
  return null;
}
