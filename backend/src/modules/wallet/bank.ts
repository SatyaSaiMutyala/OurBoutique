import type { BankAccount } from '../../contract/index.js';

type BankRow = { bankHolder: string | null; bankName: string | null; bankAccount: string | null; bankIfsc: string | null };

/** The boutique's bank account, or null until all of it is there. */
export const bankOf = (b: BankRow): BankAccount | null =>
  b.bankHolder && b.bankName && b.bankAccount && b.bankIfsc ? { holder: b.bankHolder, name: b.bankName, account: b.bankAccount, ifsc: b.bankIfsc } : null;

/** The columns for a bank account (null clears it). */
export const bankColumns = (b: BankAccount | null) => ({ bankHolder: b?.holder ?? null, bankName: b?.name ?? null, bankAccount: b?.account ?? null, bankIfsc: b?.ifsc ?? null });
