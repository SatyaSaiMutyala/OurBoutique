import { Router } from 'express';
import { prisma } from '../../db/prisma.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { pageMeta } from '../../lib/list.js';
import { notFound } from '../../lib/ApiError.js';
import { Messages } from '../../lib/messages.js';
import { ok, page } from '../../lib/respond.js';
import { parse } from '../../lib/validate.js';
import { TOP_RATED_FROM } from '../../contract/index.js';
import { platformSettings } from '../../services/settings.js';
import { boutiqueIdParam, publicListParams } from './boutiques.schemas.js';
import { cardView, cityCentre, detailView, distanceKm, LIVE, liveMenu } from './boutiques.service.js';

/** /api/boutiques — customers (web + app) browse approved boutiques. No login needed. */
export const boutiquesRoutes = Router();

const cardInclude = {
  prices: { select: { itemId: true, price: true } },
  designCharges: { select: { serviceId: true, levelKey: true, amount: true } },
  photos: { orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }], take: 1 },
} satisfies Prisma.BoutiqueInclude;

/**
 * ?search=&styles=blouse,lehenga&fastrack=true&visitToday=true&topRated=true&offers=true&ids=&sort=recommended|top|nearest&lat=&lng=&page=&limit=
 * Recommended: boutiques taking orders first, then the nearest. Within the service radius when the customer's location is sent.
 */
boutiquesRoutes.get('/', async (req, res) => {
  const q = parse(publicListParams, req.query);
  const search = q.search;
  // Only what the admin still offers counts for the style filter and the search.
  const menu = await liveMenu();
  const offered = [...menu.items.keys()];
  const styles = q.styles?.filter(id => menu.items.has(id));
  const where: Prisma.BoutiqueWhereInput = {
    ...LIVE,
    ...(q.ids ? { id: { in: q.ids } } : {}),
    ...(styles ? { prices: { some: { itemId: { in: styles }, price: { gt: 0 } } } } : {}),
    ...(q.fastrack ? { fastrack: true } : {}),
    ...(q.visitToday ? { sameDayVisit: true } : {}),
    ...(q.topRated ? { rating: { gte: TOP_RATED_FROM } } : {}),
    ...(q.offers ? { offer: { not: null } } : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: search } },
            { area: { contains: search } },
            { address: { contains: search } },
            { tagline: { contains: search } },
            { ownerName: { contains: search } },
            { prices: { some: { itemId: { contains: search, in: offered }, price: { gt: 0 } } } },
          ],
        }
      : {}),
  };

  // Distances are worked out here, so the matching boutiques are sorted first and then one page is loaded.
  const located = q.lat !== undefined && q.lng !== undefined;
  const from = located ? { lat: q.lat!, lng: q.lng! } : cityCentre();
  const radius = located ? (await platformSettings()).serviceRadiusKm : Infinity;
  const all = await prisma.boutique.findMany({ where, select: { id: true, latitude: true, longitude: true, rating: true, online: true, approvedAt: true } });
  const ranked = all
    .map(b => ({ ...b, km: distanceKm(from, b) }))
    .filter(b => b.km === null || b.km <= radius)
    .sort((a, b) => {
      const near = (a.km ?? Infinity) - (b.km ?? Infinity);
      if (q.sort === 'top') return b.rating - a.rating || near;
      if (q.sort === 'nearest') return near;
      return Number(b.online) - Number(a.online) || near;
    });
  const pageIds = ranked.slice((q.page - 1) * q.limit, q.page * q.limit).map(b => b.id);

  const rows = await prisma.boutique.findMany({ where: { id: { in: pageIds } }, include: cardInclude });
  const byId = new Map(rows.map(r => [r.id, r]));
  const items = pageIds.flatMap(id => {
    const row = byId.get(id);
    return row ? [cardView(row, menu, from)] : [];
  });
  page(res, items, pageMeta(q, ranked.length));
});

/** A boutique's page: details, services and prices, gallery. */
boutiquesRoutes.get('/:id', async (req, res) => {
  const id = parse(boutiqueIdParam, req.params.id);
  const [row, menu] = await Promise.all([
    prisma.boutique.findFirst({
      where: { id, ...LIVE },
      include: { ...cardInclude, photos: { orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] } },
    }),
    liveMenu(),
  ]);
  if (!row) throw notFound(Messages.boutiqueNotFound);
  ok(res, detailView(row, menu));
});
