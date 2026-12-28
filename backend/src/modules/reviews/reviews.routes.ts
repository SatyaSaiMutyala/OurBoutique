import { Router, type Request } from 'express';
import { prisma } from '../../db/prisma.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { badRequest, notFound } from '../../lib/ApiError.js';
import { dateRange, listQuery, pageArgs, pageMeta, searchWhere } from '../../lib/list.js';
import { Messages } from '../../lib/messages.js';
import { done, ok, page } from '../../lib/respond.js';
import { parse } from '../../lib/validate.js';
import { z } from '../../lib/zod.js';
import { actor, authenticate, requireAccess } from '../../middlewares/auth.js';
import { logActivity } from '../../services/activity.js';
import { LIVE } from '../boutiques/boutiques.service.js';
import { boutiqueReviews, refreshRating, REVIEWED, reviewSelect, reviewView } from './reviews.service.js';
import { liveOrder } from '../../realtime/live.js';

const blank = (v: unknown) => (v === '' ? undefined : v);
const pageOnly = listQuery.pick({ page: true, limit: true });

/** GET /api/boutiques/:id/reviews — what customers read on a boutique's page (visible ones, 15 a page). */
export const boutiqueReviewRoutes = Router();
boutiqueReviewRoutes.get('/:id/reviews', async (req, res) => {
  const id = String(req.params.id);
  const b = await prisma.boutique.findFirst({ where: { id, ...LIVE }, select: { id: true } });
  if (!b) throw notFound(Messages.boutiqueNotFound);
  const out = await boutiqueReviews(b.id, parse(pageOnly, req.query));
  page(res, out.items, { ...out.meta, summary: out.summary } as typeof out.meta);
});

/** GET /api/partner/reviews — the boutique's own reviews (the ones customers see). */
export const partnerReviewRoutes = Router();
partnerReviewRoutes.use(authenticate('partner'));
partnerReviewRoutes.get('/', async (req: Request, res) => {
  const b = await prisma.boutique.findUnique({ where: { partnerId: actor(req).id }, select: { id: true } });
  if (!b) throw notFound(Messages.boutiqueMissing);
  const out = await boutiqueReviews(b.id, parse(pageOnly, req.query));
  page(res, out.items, { ...out.meta, summary: out.summary } as typeof out.meta);
});

/**
 * /api/admin/reviews — every review, hidden ones too. Hide one (stops showing and counting) or remove
 * it (the stars and words are cleared). The boutique's rating moves either way.
 */
export const adminReviewRoutes = Router();
const adminParams = listQuery.extend({
  boutiqueId: z.preprocess(blank, z.string().max(40).optional()),
  /** 1–5 (exactly), low (3★ and below) or high (4★ and above). */
  rating: z.preprocess(blank, z.enum(['1', '2', '3', '4', '5', 'low', 'high']).optional()),
  hidden: z.preprocess(blank, z.enum(['true', 'false']).optional()),
});
const hideBody = z.object({ hidden: z.boolean({ error: 'Say whether to hide it.' }) }).strict();

adminReviewRoutes.get('/', authenticate('admin'), requireAccess('reviews'), async (req, res) => {
  const q = parse(adminParams, req.query);
  const where: Prisma.OrderWhereInput = {
    ...REVIEWED,
    ...(q.boutiqueId ? { boutiqueId: q.boutiqueId } : {}),
    ...(q.rating ? { rating: q.rating === 'low' ? { lte: 3 } : q.rating === 'high' ? { gte: 4 } : Number(q.rating) } : {}),
    ...(q.hidden ? { reviewHidden: q.hidden === 'true' } : {}),
    ...(dateRange(q) ? { reviewedAt: dateRange(q) } : {}),
    ...searchWhere(q.search, ['id', 'review', 'customer.name', 'boutique.name']),
  };
  const [rows, total] = await Promise.all([
    prisma.order.findMany({ where, select: reviewSelect, orderBy: [{ reviewedAt: 'desc' }, { id: 'desc' }], ...pageArgs(q) }),
    prisma.order.count({ where }),
  ]);
  page(res, rows.map(o => reviewView(o, true)), pageMeta(q, total));
});

async function reviewed(orderId: string) {
  const o = await prisma.order.findFirst({ where: { id: orderId, ...REVIEWED }, select: { ...reviewSelect, boutiqueId: true } });
  if (!o) throw notFound(Messages.reviewNotFound);
  return o;
}

adminReviewRoutes.patch('/:orderId', authenticate('admin'), requireAccess('reviews', 'edit'), async (req, res) => {
  const { hidden } = parse(hideBody, req.body);
  const o = await reviewed(String(req.params.orderId));
  if (o.reviewHidden === hidden) throw badRequest(hidden ? Messages.reviewAlreadyHidden : Messages.reviewAlreadyShown, 'no_change');
  await prisma.$transaction(async tx => {
    await tx.order.update({ where: { id: o.id }, data: { reviewHidden: hidden } });
    await refreshRating(tx, o.boutiqueId);
  });
  await logActivity(actor(req), { action: hidden ? 'review.hide' : 'review.show', entityType: 'order', entityId: o.id, summary: `${hidden ? 'Hid' : 'Showed'} the review on ${o.id} (${o.boutique.name})` });
  liveOrder(o.id);
  ok(res, reviewView({ ...o, reviewHidden: hidden }, true), hidden ? Messages.reviewHidden : Messages.reviewShown);
});

adminReviewRoutes.delete('/:orderId', authenticate('admin'), requireAccess('reviews', 'edit'), async (req, res) => {
  const o = await reviewed(String(req.params.orderId));
  await prisma.$transaction(async tx => {
    await tx.order.update({ where: { id: o.id }, data: { rating: null, review: null, reviewedAt: null, reviewHidden: false } });
    await refreshRating(tx, o.boutiqueId);
  });
  await logActivity(actor(req), { action: 'review.remove', entityType: 'order', entityId: o.id, summary: `Removed the review on ${o.id} (${o.boutique.name})` });
  liveOrder(o.id);
  done(res, Messages.reviewRemoved);
});
