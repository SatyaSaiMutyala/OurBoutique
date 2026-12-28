import { Router } from 'express';
import { prisma } from '../../db/prisma.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { pageArgs, pageMeta } from '../../lib/list.js';
import { ok, page } from '../../lib/respond.js';
import { parse } from '../../lib/validate.js';
import { platformSettings } from '../../services/settings.js';
import { dressIdParam, shopListParams } from './dresses.schemas.js';
import { dressInclude, dressView, findDress, IN_SHOP } from './dresses.service.js';

/** /api/dresses — "Shop Now" on the website and the customer app. No login needed. */
export const shopRoutes = Router();

const SORTS: Record<string, Prisma.DressOrderByWithRelationInput[]> = {
  popular: [{ sold: 'desc' }, { reviewsCount: 'desc' }, { createdAt: 'desc' }],
  newest: [{ createdAt: 'desc' }],
  // The boutique's price orders the same as the customer price for one boutique; close enough across boutiques.
  priceLow: [{ vendorPrice: 'asc' }],
  priceHigh: [{ vendorPrice: 'desc' }],
  rating: [{ rating: 'desc' }, { reviewsCount: 'desc' }],
};

/**
 * ?search=&categoryId=&boutiqueId=&ids=a,b&sizes=M,L&minPrice=&maxPrice=&inStock=true&sort=popular|newest|priceLow|priceHigh|rating&page=&limit=
 * Live dresses of live boutiques; sold-out ones come last. Prices are what customers pay.
 */
shopRoutes.get('/', async (req, res) => {
  const q = parse(shopListParams, req.query);
  const settings = await platformSettings();
  const where: Prisma.DressWhereInput = {
    ...IN_SHOP,
    ...(q.categoryId ? { categoryId: q.categoryId } : {}),
    ...(q.boutiqueId ? { boutiqueId: q.boutiqueId } : {}),
    ...(q.ids ? { id: { in: q.ids } } : {}),
    ...(q.inStock ? { stock: { gt: 0 } } : {}),
    ...(q.search
      ? { OR: [{ name: { contains: q.search } }, { fabric: { contains: q.search } }, { description: { contains: q.search } }, { boutique: { name: { contains: q.search } } }] }
      : {}),
  };
  // Sizes and the customer price (price + each boutique's %) are checked here, then one page is loaded.
  const all = await prisma.dress.findMany({ where, include: dressInclude, orderBy: SORTS[q.sort ?? 'popular'] });
  const views = all
    .map(d => dressView(d, settings.defaultDressCommissionPct))
    .filter(d => (!q.sizes || q.sizes.some(s => d.sizes.includes(s))) && (q.minPrice === undefined || d.price >= q.minPrice) && (q.maxPrice === undefined || d.price <= q.maxPrice));
  if (q.sort === 'priceLow') views.sort((a, b) => a.price - b.price);
  if (q.sort === 'priceHigh') views.sort((a, b) => b.price - a.price);
  // Sold out last, keeping the order otherwise.
  const sorted = [...views.filter(d => d.stock > 0), ...views.filter(d => d.stock === 0)];
  const { skip, take } = pageArgs(q);
  page(res, sorted.slice(skip, skip + take), pageMeta(q, sorted.length));
});

shopRoutes.get('/:id', async (req, res) => {
  const d = await findDress({ id: parse(dressIdParam, req.params.id), ...IN_SHOP });
  ok(res, dressView(d, (await platformSettings()).defaultDressCommissionPct));
});
