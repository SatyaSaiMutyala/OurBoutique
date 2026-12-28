import { Router, type Request } from 'express';
import { prisma } from '../../db/prisma.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { badRequest, conflict, notFound } from '../../lib/ApiError.js';
import { dateRange, pageArgs, pageMeta, sortBy } from '../../lib/list.js';
import { Messages } from '../../lib/messages.js';
import { created, done, ok, page } from '../../lib/respond.js';
import { parse } from '../../lib/validate.js';
import { z } from '../../lib/zod.js';
import { actor, authenticate, requireAccess } from '../../middlewares/auth.js';
import { logActivity } from '../../services/activity.js';
import { removeUpload } from '../../services/uploads.js';
import { bankColumns } from '../wallet/bank.js';
import { lockBoutique, moveWallet } from '../wallet/wallet.service.js';
import { DEPOSIT_METHOD_LABELS, type DepositStatus } from '../../contract/index.js';
import { endAllSessions } from '../auth/sessions.js';
import { adminCreate, adminListParams, adminPatch, boutiqueIdParam, depositBody, rateCardPatch, rejectBody } from './boutiques.schemas.js';
import {
  adminView,
  approvalTerms,
  assertNameFree,
  depositAfterFreeBookings,
  findFull,
  freeBoutiqueId,
  fullInclude,
  liveMenu,
  newPartnerCode,
  partnerStatus,
  saveRateCard,
} from './boutiques.service.js';
import { announceBoutique } from '../../services/announce.js';

/** /api/admin/boutiques — admin panel → Boutiques. Everyone can look; managers and super admins can change. */
export const adminBoutiquesRoutes = Router();
const canView = [authenticate('admin'), requireAccess('boutiques')];
const canManage = [authenticate('admin'), requireAccess('boutiques', 'edit')];

const idOf = (req: Request) => parse(boutiqueIdParam, req.params.id);
const by = (id: string) => ({ entityType: 'boutique', entityId: id });
const localPhone = (phone: string) => phone.replace(/^\+91/, '');

const view = async (id: string) => adminView(await findFull({ id }), await liveMenu());

function boutiqueSearch(search: string | undefined): Prisma.BoutiqueWhereInput | undefined {
  if (!search) return undefined;
  const OR: Prisma.BoutiqueWhereInput[] = [
    { name: { contains: search } },
    { ownerName: { contains: search } },
    { area: { contains: search } },
    { address: { contains: search } },
    { code: { contains: search } },
    { email: { contains: search } },
  ];
  if (/^[\d\s+()-]+$/.test(search)) {
    let digits = search.replace(/\D/g, '');
    if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
    if (digits) OR.push({ partner: { phone: { contains: digits } } });
  }
  return { OR };
}

/** ?search=&status=pending|approved|rejected|blocked&deposit=notDue|due|paid|waived|refunded&online=yes|no&from=&to=&sort=&page=&limit= (waiting ones first). */
adminBoutiquesRoutes.get('/', ...canView, async (req, res) => {
  const q = parse(adminListParams, req.query);
  const joined = dateRange(q);
  const where: Prisma.BoutiqueWhereInput = {
    ...(q.status ? { partner: { status: partnerStatus(q.status) } } : {}),
    ...(q.deposit ? { depositStatus: q.deposit } : {}),
    ...(q.online ? { online: q.online === 'yes' } : {}),
    ...(joined ? { createdAt: joined } : {}),
    ...boutiqueSearch(q.search),
  };
  const orderBy = q.sort
    ? sortBy(q.sort, ['name', 'createdAt', 'rating', 'ordersDone', 'area'], { createdAt: 'desc' })
    : [{ partner: { status: 'asc' as const } }, { createdAt: 'desc' as const }];
  const [rows, total, menu] = await Promise.all([
    prisma.boutique.findMany({ where, include: fullInclude, orderBy, ...pageArgs(q) }),
    prisma.boutique.count({ where }),
    liveMenu(),
  ]);
  page(res, rows.map(r => adminView(r, menu)), pageMeta(q, total));
});

/** How many boutiques wait for approval (the sidebar badge). */
adminBoutiquesRoutes.get('/pending-count', ...canView, async (_req, res) => {
  ok(res, { pending: await prisma.boutique.count({ where: { partner: { status: 'pending' } } }) });
});

adminBoutiquesRoutes.get('/:id', ...canView, async (req, res) => {
  ok(res, await view(idOf(req)));
});

/** The admin adds a boutique: it is approved at once and the owner logs in with the phone number. */
adminBoutiquesRoutes.post('/', ...canManage, async (req, res) => {
  const { phone, bank, ...body } = parse(adminCreate, req.body);
  await assertNameFree(body.name);
  const existing = await prisma.partnerAccount.findUnique({ where: { phone }, select: { id: true, boutique: { select: { id: true } } } });
  if (existing?.boutique) throw conflict(Messages.partnerPhoneTaken, 'phone_taken');
  const terms = await approvalTerms({ approvedAt: null });
  const id = await freeBoutiqueId(body.name);
  await prisma.$transaction(async tx => {
    const partner = existing
      ? await tx.partnerAccount.update({ where: { id: existing.id }, data: { status: 'active', name: body.ownerName } })
      : await tx.partnerAccount.create({ data: { phone, name: body.ownerName, status: 'active' } });
    await tx.boutique.create({
      data: { ...body, ...terms, ...(bank ? bankColumns(bank) : {}), id, code: await newPartnerCode(), partnerId: partner.id, tags: body.tags ?? [], closedOn: body.closedOn ?? [], online: true },
    });
  });
  await logActivity(actor(req), { action: 'boutique.create', ...by(id), summary: `Added boutique ${body.name} (${localPhone(phone)})` });
  created(res, await view(id), Messages.boutiqueAdded(body.name, localPhone(phone)));
});

adminBoutiquesRoutes.patch('/:id', ...canManage, async (req, res) => {
  const id = idOf(req);
  const body = parse(adminPatch, req.body);
  const before = await findFull({ id });
  if (body.name !== undefined) await assertNameFree(body.name, id);
  if (body.online === true && before.partner.status !== 'active') throw badRequest(Messages.approveFirst(before.name), 'not_approved');
  const { phone, tags, closedOn, freeBookingsLeft, bank, ...rest } = body;

  if (phone !== undefined && phone !== before.partner.phone) {
    const taken = await prisma.partnerAccount.findUnique({ where: { phone }, select: { id: true } });
    if (taken) throw conflict(Messages.partnerPhoneTaken, 'phone_taken');
  }
  const data: Prisma.BoutiqueUpdateInput = { ...rest, ...(tags ? { tags } : {}), ...(closedOn ? { closedOn } : {}), ...(bank !== undefined ? bankColumns(bank) : {}) };
  if (freeBookingsLeft !== undefined) {
    data.freeBookingsLeft = freeBookingsLeft;
    data.depositStatus = depositAfterFreeBookings(before, freeBookingsLeft);
  }
  await prisma.$transaction(async tx => {
    await tx.boutique.update({ where: { id }, data });
    if (phone !== undefined || body.ownerName !== undefined) {
      await tx.partnerAccount.update({ where: { id: before.partnerId }, data: { ...(phone ? { phone } : {}), ...(body.ownerName ? { name: body.ownerName } : {}) } });
    }
  });
  // A new number: the owner logs in again with it.
  if (phone !== undefined && phone !== before.partner.phone) await endAllSessions({ type: 'partner', id: before.partnerId });

  const name = body.name ?? before.name;
  const me = actor(req);
  const only = (key: keyof typeof body) => Object.keys(body).length === 1 && body[key] !== undefined;
  const onlyFree = only('freeBookingsLeft');
  if (freeBookingsLeft !== undefined && freeBookingsLeft !== before.freeBookingsLeft) {
    await logActivity(me, { action: 'boutique.freeBookings', ...by(id), summary: `Set ${name}’s free bookings to ${freeBookingsLeft} (was ${before.freeBookingsLeft})` });
  }
  if (!onlyFree) await logActivity(me, { action: 'boutique.update', ...by(id), summary: `Edited ${name}’s details` });
  const message = onlyFree
    ? Messages.freeBookingsSaved(name, freeBookingsLeft!)
    : only('online')
      ? body.online
        ? Messages.boutiqueOnlineByAdmin(name)
        : Messages.boutiqueOfflineByAdmin(name)
      : only('dressCommissionPct')
        ? Messages.dressCommissionSaved(name, body.dressCommissionPct ?? null)
        : Messages.boutiqueSaved(name);
  ok(res, await view(id), message);
});

/* Approval */

async function setStatus(req: Request, next: 'active' | 'rejected' | 'blocked', reason?: string) {
  const id = idOf(req);
  const row = await findFull({ id });
  const current = row.partner.status;
  const word = { pending: 'waiting for approval', active: 'approved', rejected: 'rejected', blocked: 'blocked' } as const;
  if (current === next) throw conflict(Messages.boutiqueAlreadyStatus(row.name, word[next]), 'same_status');
  const data: Prisma.BoutiqueUpdateInput = {};
  if (next === 'active') Object.assign(data, await approvalTerms(row), { online: true });
  if (next === 'rejected') Object.assign(data, { rejectReason: reason ?? null, online: false });
  if (next === 'blocked') data.online = false;
  await prisma.$transaction([
    prisma.boutique.update({ where: { id }, data }),
    prisma.partnerAccount.update({ where: { id: row.partnerId }, data: { status: next } }),
  ]);
  // Rejected or blocked: signed out of the partner app at once.
  if (next !== 'active') await endAllSessions({ type: 'partner', id: row.partnerId });
  return { id, row, current };
}

adminBoutiquesRoutes.post('/:id/approve', ...canManage, async (req, res) => {
  const pre = await findFull({ id: idOf(req) });
  if (pre.partner.status === 'blocked') throw conflict(Messages.boutiqueCantApprove(pre.name), 'blocked');
  const { id, row } = await setStatus(req, 'active');
  await logActivity(actor(req), { action: 'boutique.approve', ...by(id), summary: `Approved ${row.name}` });
  announceBoutique(id, { type: 'approved' });
  ok(res, await view(id), Messages.boutiqueApproved(row.name));
});

adminBoutiquesRoutes.post('/:id/reject', ...canManage, async (req, res) => {
  const { reason } = parse(rejectBody, req.body);
  const pre = await findFull({ id: idOf(req) });
  if (pre.partner.status !== 'pending') throw conflict(Messages.boutiqueCantReject(pre.name), 'not_pending');
  const { id, row } = await setStatus(req, 'rejected', reason);
  await logActivity(actor(req), { action: 'boutique.reject', ...by(id), summary: `Rejected ${row.name}: ${reason}` });
  announceBoutique(id, { type: 'rejected' });
  ok(res, await view(id), Messages.boutiqueRejected(row.name));
});

adminBoutiquesRoutes.post('/:id/block', ...canManage, async (req, res) => {
  const { id, row } = await setStatus(req, 'blocked');
  await logActivity(actor(req), { action: 'boutique.block', ...by(id), summary: `Blocked ${row.name}` });
  ok(res, await view(id), Messages.boutiqueBlocked(row.name));
});

/** Back to approved (it keeps its free bookings and deposit). */
adminBoutiquesRoutes.post('/:id/unblock', ...canManage, async (req, res) => {
  const pre = await findFull({ id: idOf(req) });
  if (pre.partner.status !== 'blocked') throw conflict(Messages.boutiqueAlreadyStatus(pre.name, 'unblocked'), 'not_blocked');
  const { id, row } = await setStatus(req, 'active');
  await logActivity(actor(req), { action: 'boutique.unblock', ...by(id), summary: `Unblocked ${row.name}` });
  ok(res, await view(id), Messages.boutiqueUnblocked(row.name));
});

/* Prices tab */

adminBoutiquesRoutes.patch('/:id/prices', ...canManage, async (req, res) => {
  const id = idOf(req);
  const body = parse(rateCardPatch, req.body);
  if (!Object.keys(body.prices ?? {}).length && !Object.keys(body.designCharges ?? {}).length) throw badRequest(Messages.pricesNothing, 'nothing_to_save');
  const row = await findFull({ id });
  await saveRateCard(id, body, { replace: false });
  await logActivity(actor(req), { action: 'boutique.prices', ...by(id), summary: `Changed ${row.name}’s prices` });
  ok(res, await view(id), Messages.pricesSaved);
});

/* Security deposit */

adminBoutiquesRoutes.post('/:id/deposit', ...canManage, async (req, res) => {
  const id = idOf(req);
  const body = parse(depositBody, req.body);
  const row = await findFull({ id });
  const status = row.depositStatus as DepositStatus;
  const note = body.note ?? null;
  let data: Prisma.BoutiqueUpdateInput;
  let summary: string;
  let message: string;
  if (body.action === 'paid') {
    if (row.depositAmount <= 0) throw badRequest(Messages.depositNoAmount, 'no_deposit');
    if (status !== 'notDue' && status !== 'due') throw conflict(Messages.depositCantPay, 'deposit_closed');
    data = { depositStatus: 'paid', depositMethod: body.method, depositPaidOn: new Date(), depositNote: note };
    summary = `Marked ${row.name}’s ₹${row.depositAmount.toLocaleString('en-IN')} deposit paid (${DEPOSIT_METHOD_LABELS[body.method]})`;
    message = Messages.depositPaid(row.name);
    announceBoutique(id, { type: 'depositPaid', amount: row.depositAmount });
  } else if (body.action === 'waived') {
    if (status !== 'notDue' && status !== 'due') throw conflict(Messages.depositCantPay, 'deposit_closed');
    data = { depositStatus: 'waived', depositNote: note };
    summary = `Waived ${row.name}’s security deposit`;
    message = Messages.depositWaived(row.name);
    announceBoutique(id, { type: 'depositWaived' });
  } else {
    if (status !== 'paid') throw conflict(Messages.depositCantRefund, 'deposit_not_paid');
    data = { depositStatus: 'refunded', depositNote: note, ...(body.method ? { depositMethod: body.method } : {}) };
    summary = `Refunded ${row.name}’s security deposit`;
    message = Messages.depositRefunded(row.name);
  }
  // "From wallet": the deposit comes out of the boutique's wallet (and a refund goes back into it).
  const fromWallet = body.action !== 'waived' && body.method === 'wallet';
  await prisma.$transaction(async tx => {
    if (fromWallet) {
      await lockBoutique(tx, id);
      const { walletBalance } = await tx.boutique.findUniqueOrThrow({ where: { id }, select: { walletBalance: true } });
      if (body.action === 'paid' && walletBalance < row.depositAmount) throw badRequest(Messages.depositWalletTooLow(walletBalance, row.depositAmount), 'wallet_too_low');
      const amount = body.action === 'paid' ? -row.depositAmount : row.depositAmount;
      await moveWallet(tx, id, 'deposit', amount, { note: body.action === 'paid' ? 'Security deposit taken from the wallet' : 'Security deposit refunded to the wallet', byAdminId: actor(req).id });
    }
    await tx.boutique.update({ where: { id }, data });
  });
  await logActivity(actor(req), { action: `boutique.deposit.${body.action}`, ...by(id), summary });
  ok(res, await view(id), message);
});

/* Gallery: the admin can take a photo down. */

adminBoutiquesRoutes.delete('/:id/photos/:photoId', ...canManage, async (req, res) => {
  const id = idOf(req);
  const photo = await prisma.boutiquePhoto.findFirst({ where: { id: parse(z.string().max(32), req.params.photoId), boutiqueId: id } });
  if (!photo) throw notFound(Messages.photoNotFound);
  const row = await findFull({ id });
  await prisma.boutiquePhoto.delete({ where: { id: photo.id } });
  const me = actor(req);
  if (photo.uploadId) await removeUpload(photo.uploadId, { type: 'admin', id: me.id }).catch(() => undefined);
  await logActivity(me, { action: 'boutique.photo.remove', ...by(id), summary: `Removed a gallery photo of ${row.name}` });
  done(res, Messages.photoRemoved);
});
