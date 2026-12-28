import { BANK_ACCOUNT_PATTERN, IFSC_PATTERN } from '../../contract/index.js';
import { listQuery } from '../../lib/list.js';
import { Messages } from '../../lib/messages.js';
import { z } from '../../lib/zod.js';

const blank = (v: unknown) => (v === '' ? undefined : v);
const text = (min: number, max: number, message: string) => z.string({ error: message }).trim().min(min, message).max(max, message);

/** The account withdrawals go to (partner app → Bank account; the admin can change it). */
export const bankBody = z
  .object({
    holder: text(2, 80, Messages.bankHolderNeeded),
    name: text(2, 80, Messages.bankNameNeeded),
    account: z.preprocess(v => (typeof v === 'string' ? v.replace(/\s/g, '') : v), z.string({ error: Messages.bankAccountWrong }).regex(BANK_ACCOUNT_PATTERN, Messages.bankAccountWrong)),
    ifsc: z.preprocess(v => (typeof v === 'string' ? v.trim().toUpperCase() : v), z.string({ error: Messages.ifscWrong }).regex(IFSC_PATTERN, Messages.ifscWrong)),
  })
  .strict();

/** No amount: the whole wallet. */
export const withdrawBody = z.object({ amount: z.number().int('Enter whole rupees.').min(1, Messages.walletEmpty).max(10_000_000).optional() }).strict();

export const entriesParams = listQuery.extend({
  kind: z.preprocess(blank, z.enum(['earning', 'withdrawal', 'withdrawalReturned', 'deposit', 'adjustment']).optional()),
});

export const withdrawalListParams = listQuery.extend({
  status: z.preprocess(blank, z.enum(['requested', 'paid', 'rejected']).optional()),
  boutiqueId: z.preprocess(blank, z.string().max(40).optional()),
});

export const walletListParams = listQuery.extend({
  /** owed = money in the wallet · negative = the boutique owes us */
  balance: z.preprocess(blank, z.enum(['owed', 'negative', 'zero']).optional()),
});

export const commissionParams = listQuery.extend({
  boutiqueId: z.preprocess(blank, z.string().max(40).optional()),
  free: z.preprocess(blank, z.enum(['yes', 'no']).optional()),
});

export const payBody = z.object({ reference: text(6, 40, Messages.referenceNeeded) }).strict();
export const rejectBody = z.object({ reason: text(5, 300, 'Please give a reason (the boutique sees it).') }).strict();
export const adjustBody = z
  .object({
    amount: z.number({ error: Messages.adjustNeedsAmount }).int('Enter whole rupees.').min(-1_000_000).max(1_000_000).refine(v => v !== 0, Messages.adjustNeedsAmount),
    note: text(3, 200, Messages.adjustNeedsNote),
  })
  .strict();

export const withdrawalIdParam = z.string().regex(/^WD\d{4,9}$/, Messages.withdrawalNotFound);
