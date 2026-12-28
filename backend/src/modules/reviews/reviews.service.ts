import { itemsTitle, shortName, type ReviewSummary, type ReviewView } from '../../contract/index.js';
import { prisma } from '../../db/prisma.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { pageArgs, pageMeta, type ListQuery } from '../../lib/list.js';

/**
 * Reviews are the rating and words on a delivered order (orders.rating / review). The boutique's rating
 * is the average of its visible ones: worked out again whenever one is given, changed, hidden or removed.
 */
type Tx = Prisma.TransactionClient;

/** Orders that carry a review. */
export const REVIEWED: Prisma.OrderWhereInput = { rating: { not: null }, reviewedAt: { not: null } };

export async function refreshRating(tx: Tx, boutiqueId: string) {
  const agg = await tx.order.aggregate({ where: { boutiqueId, ...REVIEWED, reviewHidden: false }, _avg: { rating: true }, _count: { rating: true } });
  const count = agg._count.rating;
  await tx.boutique.update({ where: { id: boutiqueId }, data: { reviewsCount: count, rating: count ? Math.round((agg._avg.rating ?? 0) * 10) / 10 : 0 } });
}

export const reviewSelect = {
  id: true,
  rating: true,
  review: true,
  reviewHidden: true,
  reviewedAt: true,
  boutique: { select: { id: true, name: true } },
  customer: { select: { name: true } },
  items: { select: { name: true }, orderBy: { sortOrder: 'asc' } },
} satisfies Prisma.OrderSelect;

type ReviewRow = Prisma.OrderGetPayload<{ select: typeof reviewSelect }>;

/** `fullName`: the admin panel sees the customer's whole name; customers and boutiques "Priya S.". */
export function reviewView(o: ReviewRow, fullName = false): ReviewView {
  return {
    orderId: o.id,
    boutique: o.boutique,
    customerName: fullName ? (o.customer.name ?? 'Customer') : shortName(o.customer.name),
    rating: o.rating ?? 0,
    text: o.review,
    title: itemsTitle(o.items),
    hidden: o.reviewHidden,
    createdAt: (o.reviewedAt ?? new Date(0)).toISOString(),
  };
}

/** A boutique's visible reviews (newest first) with its rating summary. */
export async function boutiqueReviews(boutiqueId: string, q: Pick<ListQuery, 'page' | 'limit'>) {
  const where: Prisma.OrderWhereInput = { boutiqueId, ...REVIEWED, reviewHidden: false };
  const [rows, total, groups] = await Promise.all([
    prisma.order.findMany({ where, select: reviewSelect, orderBy: [{ reviewedAt: 'desc' }, { id: 'desc' }], ...pageArgs(q) }),
    prisma.order.count({ where }),
    prisma.order.groupBy({ by: ['rating'], where, _count: { _all: true } }),
  ]);
  const stars: ReviewSummary['stars'] = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let sum = 0;
  for (const g of groups) {
    const r = Math.min(5, Math.max(1, Math.round(g.rating ?? 0))) as 1 | 2 | 3 | 4 | 5;
    stars[r] += g._count._all;
    sum += (g.rating ?? 0) * g._count._all;
  }
  const summary: ReviewSummary = { rating: total ? Math.round((sum / total) * 10) / 10 : 0, count: total, stars };
  return { items: rows.map(o => reviewView(o)), meta: pageMeta(q, total), summary };
}
