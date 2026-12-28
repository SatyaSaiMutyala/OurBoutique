import { Router, type Request } from 'express';
import { prisma } from '../../db/prisma.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { notFound } from '../../lib/ApiError.js';
import { pageArgs, pageMeta, searchWhere } from '../../lib/list.js';
import { Messages } from '../../lib/messages.js';
import { created, done, ok, page } from '../../lib/respond.js';
import { parse } from '../../lib/validate.js';
import { actor, authenticate, requireActivePartner } from '../../middlewares/auth.js';
import { logActivity } from '../../services/activity.js';
import { platformSettings } from '../../services/settings.js';
import { dressBody, dressIdParam, dressListParams, dressOrderIdParam, dressOrderListParams, dressPatch } from './dresses.schemas.js';
import {
  dressInclude,
  dressOrderInclude,
  dressOrderView,
  dressStatusWhere,
  dropPhotos,
  findDress,
  findDressOrder,
  freeDressId,
  mrpFor,
  packFor,
  partnerDressView,
  photosOf,
  resolvePhotos,
} from './dresses.service.js';
import { announceDress } from '../../services/announce.js';

/**
 * /api/partner/dresses — the boutique's ready-made dresses ("My products"), and
 * /api/partner/dress-orders — customers' orders for them (pack). Only an approved boutique sells.
 * Photos are uploaded first (POST /uploads, purpose dress-photo); the dress lists their ids.
 */
export const partnerDressRoutes = Router();
partnerDressRoutes.use(authenticate('partner'), requireActivePartner());
export const partnerDressOrderRoutes = Router();
partnerDressOrderRoutes.use(authenticate('partner'), requireActivePartner());

async function myBoutique(req: Request) {
  const b = await prisma.boutique.findUnique({ where: { partnerId: actor(req).id }, select: { id: true, name: true, dressCommissionPct: true } });
  if (!b) throw notFound(Messages.boutiqueMissing);
  return b;
}
const owner = (req: Request) => ({ type: 'partner' as const, id: actor(req).id });
const defaultPct = async () => (await platformSettings()).defaultDressCommissionPct;

/** ?search=&status=live|hidden|pending|rejected|soldOut&categoryId= — newest first. */
partnerDressRoutes.get('/', async (req, res) => {
  const q = parse(dressListParams, req.query);
  const b = await myBoutique(req);
  const where: Prisma.DressWhereInput = { boutiqueId: b.id, ...dressStatusWhere(q.status), ...(q.categoryId ? { categoryId: q.categoryId } : {}), ...searchWhere(q.search, ['name', 'fabric']) };
  const [rows, total, pct] = await Promise.all([
    prisma.dress.findMany({ where, include: dressInclude, orderBy: { createdAt: 'desc' }, ...pageArgs(q) }),
    prisma.dress.count({ where }),
    defaultPct(),
  ]);
  page(res, rows.map(d => partnerDressView(d, pct)), pageMeta(q, total));
});

partnerDressRoutes.get('/:id', async (req, res) => {
  const b = await myBoutique(req);
  ok(res, partnerDressView(await findDress({ id: parse(dressIdParam, req.params.id), boutiqueId: b.id }), await defaultPct()));
});

/** A new dress: live at once, or waiting for approval when the admin has dress approval on. */
partnerDressRoutes.post('/', async (req, res) => {
  const body = parse(dressBody, req.body);
  const b = await myBoutique(req);
  const settings = await platformSettings();
  const pct = b.dressCommissionPct ?? settings.defaultDressCommissionPct;
  const { photos } = await resolvePhotos(body.photos, owner(req));
  const row = await prisma.dress.create({
    data: {
      id: await freeDressId(body.name),
      boutiqueId: b.id,
      name: body.name,
      categoryId: body.categoryId,
      vendorPrice: body.vendorPrice,
      mrp: mrpFor(body, pct),
      sizes: body.sizes,
      stock: body.stock,
      fabric: body.fabric ?? '',
      description: body.description ?? '',
      photos,
      live: body.live ?? true,
      approval: settings.dressApproval ? 'pending' : 'approved',
    },
    include: dressInclude,
  });
  if (row.approval === 'pending') announceDress(row.id, 'waiting');
  await logActivity(actor(req), { action: 'dress.add', entityType: 'dress', entityId: row.id, summary: `${b.name} added ${row.name}` });
  created(res, partnerDressView(row, settings.defaultDressCommissionPct), settings.dressApproval ? Messages.dressAddedForApproval(row.name) : Messages.dressAdded(row.name));
});

/** Send only what changed. `live` alone shows or hides it. A rejected dress goes back for approval when changed. */
partnerDressRoutes.patch('/:id', async (req, res) => {
  const body = parse(dressPatch, req.body);
  const b = await myBoutique(req);
  const d = await findDress({ id: parse(dressIdParam, req.params.id), boutiqueId: b.id });
  const settings = await platformSettings();
  const pct = b.dressCommissionPct ?? settings.defaultDressCommissionPct;
  const resolved = body.photos ? await resolvePhotos(body.photos, owner(req), photosOf(d)) : null;
  const keys = Object.keys(body);
  const onlyLive = keys.length === 1 && keys[0] === 'live';
  const priceChanged = body.vendorPrice !== undefined || body.mrp !== undefined;
  const row = await prisma.dress.update({
    where: { id: d.id },
    data: {
      ...(body.name !== undefined ? { name: body.name } : {}),
      ...(body.categoryId !== undefined ? { categoryId: body.categoryId } : {}),
      ...(body.vendorPrice !== undefined ? { vendorPrice: body.vendorPrice } : {}),
      ...(priceChanged ? { mrp: mrpFor({ vendorPrice: body.vendorPrice ?? d.vendorPrice, mrp: body.mrp === undefined ? d.mrp : body.mrp }, pct) } : {}),
      ...(body.sizes !== undefined ? { sizes: body.sizes } : {}),
      ...(body.stock !== undefined ? { stock: body.stock } : {}),
      ...(body.fabric !== undefined ? { fabric: body.fabric } : {}),
      ...(body.description !== undefined ? { description: body.description } : {}),
      ...(resolved ? { photos: resolved.photos } : {}),
      ...(body.live !== undefined ? { live: body.live } : {}),
      ...(d.approval === 'rejected' && !onlyLive ? { approval: settings.dressApproval ? 'pending' : 'approved', rejectReason: null } : {}),
    },
    include: dressInclude,
  });
  if (resolved) await dropPhotos(resolved.dropped);
  if (d.approval === 'rejected' && row.approval === 'pending') announceDress(row.id, 'waiting');
  const message = onlyLive ? (row.live ? Messages.dressShown(row.name) : Messages.dressHidden(row.name)) : Messages.dressSaved(row.name);
  ok(res, partnerDressView(row, settings.defaultDressCommissionPct), message);
});

/** Removed from the shop for good (orders keep their copy of it). */
partnerDressRoutes.delete('/:id', async (req, res) => {
  const b = await myBoutique(req);
  const d = await findDress({ id: parse(dressIdParam, req.params.id), boutiqueId: b.id });
  await prisma.dress.delete({ where: { id: d.id } });
  await dropPhotos(photosOf(d));
  await logActivity(actor(req), { action: 'dress.remove', entityType: 'dress', entityId: d.id, summary: `${b.name} removed ${d.name}` });
  done(res, Messages.dressRemoved(d.name));
});

/* ─── Their dress orders ─────────────────────────────────────── */

/** ?status=topack|active|past&search= — orders with this boutique's pieces, newest first (paid ones only). */
partnerDressOrderRoutes.get('/', async (req, res) => {
  const q = parse(dressOrderListParams, req.query);
  const b = await myBoutique(req);
  const mine = { boutiqueId: b.id };
  const status: Prisma.DressOrderWhereInput =
    q.status === 'topack'
      ? { status: 'placed', lines: { some: { ...mine, packedAt: null } } }
      : q.status === 'active'
        ? { status: { in: ['placed', 'packed', 'shipped'] } }
        : q.status === 'past'
          ? { status: { in: ['delivered', 'cancelled'] }, placedAt: { not: null } }
          : { status: { not: 'unpaid' }, placedAt: { not: null } };
  const where: Prisma.DressOrderWhereInput = {
    lines: { some: mine },
    AND: [status, ...(q.search ? [{ OR: [{ id: { contains: q.search } }, { lines: { some: { ...mine, name: { contains: q.search } } } }] }] : [])],
  };
  const [rows, total] = await Promise.all([
    prisma.dressOrder.findMany({ where, include: dressOrderInclude, orderBy: { createdAt: 'desc' }, ...pageArgs(q) }),
    prisma.dressOrder.count({ where }),
  ]);
  page(res, rows.map(o => dressOrderView(o, 'partner', b.id)), pageMeta(q, total));
});

partnerDressOrderRoutes.get('/:id', async (req, res) => {
  const b = await myBoutique(req);
  const o = await findDressOrder({ id: parse(dressOrderIdParam, req.params.id), lines: { some: { boutiqueId: b.id } }, status: { not: 'unpaid' } });
  ok(res, dressOrderView(o, 'partner', b.id));
});

/** Its pieces are packed: our delivery partner picks the order up once every boutique has packed. */
partnerDressOrderRoutes.post('/:id/pack', async (req, res) => {
  const b = await myBoutique(req);
  const o = await findDressOrder({ id: parse(dressOrderIdParam, req.params.id), lines: { some: { boutiqueId: b.id } }, status: { not: 'unpaid' } });
  const all = await packFor(o, b.id);
  await logActivity(actor(req), { action: 'dress.pack', entityType: 'dressOrder', entityId: o.id, summary: `${b.name} packed ${o.id}` });
  ok(res, dressOrderView(await findDressOrder({ id: o.id }), 'partner', b.id), all ? Messages.dressPacked(o.id) : Messages.dressPackedWaiting(o.id));
});
