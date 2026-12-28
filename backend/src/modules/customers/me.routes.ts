import { Router, type Request } from 'express';
import { prisma } from '../../db/prisma.js';
import { Messages } from '../../lib/messages.js';
import { created, done, ok } from '../../lib/respond.js';
import { parse } from '../../lib/validate.js';
import { z } from '../../lib/zod.js';
import { actor, authenticate } from '../../middlewares/auth.js';
import { conflict, notFound } from '../../lib/ApiError.js';
import { lockCustomer, moveRewards, rewardsView } from '../../services/rewards.js';
import { addressBody, addressPatch, boutiqueIdParam, profilePatch } from './customers.schemas.js';
import {
  addAddress,
  customerSelect,
  findCustomer,
  listAddresses,
  newReferralCode,
  profileView,
  removeAddress,
  saveBoutique,
  savedBoutiqueIds,
  unsaveBoutique,
  updateAddress,
} from './customers.service.js';

/**
 * /api/me — the signed-in customer's own profile, addresses and saved boutiques
 * (website + customer app). Everything here needs a customer login.
 */
export const meRoutes = Router();
meRoutes.use(authenticate('customer'));

const me = (req: Request) => actor(req).id;
const addressId = (req: Request) => parse(z.string().max(32), req.params.id);

/* Rewards (Phase 9): balance, scratch cards, referral code */

meRoutes.get('/rewards', async (req, res) => {
  ok(res, await rewardsView(me(req)));
});

/** Scratching shows the amount and adds it to her rewards (once). */
meRoutes.post('/rewards/cards/:id/scratch', async (req, res) => {
  const id = me(req);
  const cardId = parse(z.string().max(32), req.params.id);
  const amount = await prisma.$transaction(async tx => {
    await lockCustomer(tx, id);
    const card = await tx.scratchCard.findFirst({ where: { id: cardId, customerId: id } });
    if (!card) throw notFound(Messages.scratchNotFound);
    if (card.scratchedAt) throw conflict(Messages.scratchAlready, 'already_scratched');
    await tx.scratchCard.update({ where: { id: card.id }, data: { scratchedAt: new Date() } });
    await moveRewards(tx, id, 'scratch', card.amount, { orderId: card.orderId, note: 'Scratch card' });
    return card.amount;
  });
  ok(res, await rewardsView(id), Messages.scratchWon(amount));
});

/* Profile */

meRoutes.get('/profile', async (req, res) => {
  ok(res, profileView(await findCustomer(me(req))));
});

meRoutes.patch('/profile', async (req, res) => {
  const id = me(req);
  const body = parse(profilePatch, req.body);
  const before = await findCustomer(id);
  // The first name gives a friendlier referral code ("PRIYA100") than the one made at sign-up.
  const code = body.name && !before.name ? await newReferralCode(body.name) : undefined;
  const row = await prisma.customer.update({ where: { id }, data: { ...body, ...(code ? { referralCode: code } : {}) }, select: customerSelect });
  const onlyPush = Object.keys(body).length === 1 && body.pushOn !== undefined;
  ok(res, profileView(row), onlyPush ? (body.pushOn ? Messages.pushOn : Messages.pushOff) : Messages.profileSaved);
});

/* Addresses */

meRoutes.get('/addresses', async (req, res) => {
  ok(res, await listAddresses(me(req)));
});

meRoutes.post('/addresses', async (req, res) => {
  const body = parse(addressBody, req.body);
  created(res, await addAddress(me(req), body), Messages.addressAdded);
});

meRoutes.patch('/addresses/:id', async (req, res) => {
  const body = parse(addressPatch, req.body);
  const { address, madeDefault } = await updateAddress(me(req), addressId(req), body);
  const onlyDefault = Object.keys(body).every(k => k === 'isDefault');
  ok(res, address, madeDefault && onlyDefault ? Messages.addressDefault : Messages.addressSaved);
});

meRoutes.delete('/addresses/:id', async (req, res) => {
  await removeAddress(me(req), addressId(req));
  done(res, Messages.addressRemoved);
});

/* Saved boutiques */

meRoutes.get('/saved-boutiques', async (req, res) => {
  ok(res, await savedBoutiqueIds(me(req)));
});

meRoutes.put('/saved-boutiques/:boutiqueId', async (req, res) => {
  const boutiqueId = parse(boutiqueIdParam, req.params.boutiqueId);
  await saveBoutique(me(req), boutiqueId);
  ok(res, await savedBoutiqueIds(me(req)), Messages.boutiqueHearted);
});

meRoutes.delete('/saved-boutiques/:boutiqueId', async (req, res) => {
  const boutiqueId = parse(boutiqueIdParam, req.params.boutiqueId);
  await unsaveBoutique(me(req), boutiqueId);
  ok(res, await savedBoutiqueIds(me(req)), Messages.boutiqueUnsaved);
});
