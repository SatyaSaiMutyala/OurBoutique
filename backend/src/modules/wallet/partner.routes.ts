import { Router, type Request } from 'express';
import { bankShort } from '../../contract/index.js';
import { prisma } from '../../db/prisma.js';
import { notFound } from '../../lib/ApiError.js';
import { pageArgs, pageMeta } from '../../lib/list.js';
import { Messages } from '../../lib/messages.js';
import { ok, page } from '../../lib/respond.js';
import { parse } from '../../lib/validate.js';
import { actor, authenticate, requireActivePartner } from '../../middlewares/auth.js';
import { logActivity } from '../../services/activity.js';
import { bankBody, entriesParams, withdrawBody } from './wallet.schemas.js';
import { bankOf, entryInclude, entryView, requestWithdrawal, walletSummary, withdrawalView } from './wallet.service.js';

async function myBoutique(req: Request) {
  const b = await prisma.boutique.findUnique({ where: { partnerId: actor(req).id }, select: { id: true, name: true } });
  if (!b) throw notFound(Messages.boutiqueMissing);
  return b;
}

/**
 * /api/partner/wallet — the Money screen: the balance, this week's withdrawals, earnings by month,
 * the history (15 a page) and Withdraw. Approved boutiques only.
 */
export const partnerWalletRoutes = Router();
partnerWalletRoutes.use(authenticate('partner'), requireActivePartner());

partnerWalletRoutes.get('/', async (req, res) => {
  const b = await myBoutique(req);
  ok(res, await walletSummary(b.id));
});

/** ?kind=earning|withdrawal|…&page=&limit= — newest first. */
partnerWalletRoutes.get('/entries', async (req, res) => {
  const b = await myBoutique(req);
  const q = parse(entriesParams, req.query);
  const where = { boutiqueId: b.id, ...(q.kind ? { kind: q.kind } : {}) };
  const [rows, total] = await Promise.all([
    prisma.walletEntry.findMany({ where, include: entryInclude, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], ...pageArgs(q) }),
    prisma.walletEntry.count({ where }),
  ]);
  page(res, rows.map(entryView), pageMeta(q, total));
});

/** { amount? } — no amount: the whole wallet. Answers the withdrawal and the new wallet. */
partnerWalletRoutes.post('/withdraw', async (req, res) => {
  const b = await myBoutique(req);
  const body = parse(withdrawBody, req.body);
  const w = await requestWithdrawal(b.id, body.amount);
  await logActivity(actor(req), { action: 'withdrawal.request', entityType: 'withdrawal', entityId: w.id, summary: `${b.name} asked to withdraw ₹${w.amount.toLocaleString('en-IN')} (${w.id})` });
  const view = withdrawalView(w);
  ok(res, { withdrawal: view, wallet: await walletSummary(b.id) }, Messages.withdrawRequested(w.amount, bankShort(view.bank)));
});

/** /api/partner/bank — the account withdrawals go to. Can be added while the boutique is waiting for approval. */
export const partnerBankRoutes = Router();
partnerBankRoutes.use(authenticate('partner'));

partnerBankRoutes.get('/', async (req, res) => {
  const b = await myBoutique(req);
  const row = await prisma.boutique.findUniqueOrThrow({ where: { id: b.id }, select: { bankHolder: true, bankName: true, bankAccount: true, bankIfsc: true } });
  ok(res, bankOf(row));
});

partnerBankRoutes.put('/', async (req, res) => {
  const b = await myBoutique(req);
  const body = parse(bankBody, req.body);
  await prisma.boutique.update({ where: { id: b.id }, data: { bankHolder: body.holder, bankName: body.name, bankAccount: body.account, bankIfsc: body.ifsc } });
  await logActivity(actor(req), { action: 'boutique.bank', entityType: 'boutique', entityId: b.id, summary: `${b.name} saved its bank account (${bankShort(body)})` });
  ok(res, body, Messages.bankSaved);
});
