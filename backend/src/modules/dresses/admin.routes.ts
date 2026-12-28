import { Router } from 'express';
import { prisma } from '../../db/prisma.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { badRequest, notFound } from '../../lib/ApiError.js';
import { dateRange, pageArgs, pageMeta, sortBy } from '../../lib/list.js';
import { Messages } from '../../lib/messages.js';
import { done, ok, page } from '../../lib/respond.js';
import { parse } from '../../lib/validate.js';
import { actor, authenticate, requireAccess } from '../../middlewares/auth.js';
import { logActivity } from '../../services/activity.js';
import { liveDressOrder } from '../../realtime/live.js';
import { assertDeliveryPartnersOn, platformSettings } from '../../services/settings.js';
import { refundOrder } from '../payments/payments.service.js';
import { adminDressActionBody, dressIdParam, dressListParams, dressOrderIdParam, dressOrderListParams, dressPatch, rejectDressBody } from './dresses.schemas.js';
import {
  adminDressStep,
  cancelDressOrder,
  dressInclude,
  dressOrderInclude,
  dressOrderView,
  dressStatusWhere,
  dropPhotos,
  findDress,
  findDressOrder,
  mrpFor,
  partnerDressView,
  photosOf,
  resolvePhotos,
} from './dresses.service.js';
import { announceDress } from '../../services/announce.js';

/**
 * /api/admin/dresses and /api/admin/dress-orders — every boutique's dresses (approve, change, hide,
 * remove) and every dress order (assign our delivery partner, record the pickup and the delivery, cancel).
 */
export const adminDressRoutes = Router();
export const adminDressOrderRoutes = Router();

const canView = [authenticate('admin'), requireAccess('dresses')];
const canManage = [authenticate('admin'), requireAccess('dresses', 'edit')];
const canViewOrders = [authenticate('admin'), requireAccess('dressOrders')];
const canManageOrders = [authenticate('admin'), requireAccess('dressOrders', 'edit')];
const defaultPct = async () => (await platformSettings()).defaultDressCommissionPct;

/* ─── Dresses ────────────────────────────────────────────────── */

/** ?search=&status=pending|live|hidden|rejected|soldOut&boutiqueId=&categoryId=&from=&to=&sort= — waiting ones first, then newest. */
adminDressRoutes.get('/', ...canView, async (req, res) => {
  const q = parse(dressListParams, req.query);
  const when = dateRange(q);
  const where: Prisma.DressWhereInput = {
    ...dressStatusWhere(q.status),
    ...(q.boutiqueId ? { boutiqueId: q.boutiqueId } : {}),
    ...(q.categoryId ? { categoryId: q.categoryId } : {}),
    ...(when ? { createdAt: when } : {}),
    ...(q.search ? { OR: [{ name: { contains: q.search } }, { id: { contains: q.search } }, { fabric: { contains: q.search } }, { boutique: { name: { contains: q.search } } }] } : {}),
  };
  const [rows, total, pct] = await Promise.all([
    prisma.dress.findMany({ where, include: dressInclude, orderBy: [{ approval: 'asc' }, sortBy(q.sort, ['createdAt', 'name', 'stock', 'sold', 'vendorPrice'], { createdAt: 'desc' })], ...pageArgs(q) }),
    prisma.dress.count({ where }),
    defaultPct(),
  ]);
  page(res, rows.map(d => partnerDressView(d, pct)), pageMeta(q, total));
});

/** The menu badges: dresses to approve, orders to pack and parcels to pick up. */
adminDressRoutes.get('/counts', ...canView, async (_req, res) => {
  const [pending, toPack, toPickUp] = await Promise.all([
    prisma.dress.count({ where: { approval: 'pending' } }),
    prisma.dressOrder.count({ where: { status: 'placed' } }),
    prisma.dressOrder.count({ where: { status: 'packed' } }),
  ]);
  ok(res, { pending, toPack, toPickUp });
});

adminDressRoutes.get('/:id', ...canView, async (req, res) => {
  ok(res, partnerDressView(await findDress({ id: parse(dressIdParam, req.params.id) }), await defaultPct()));
});

/** Any field (price, stock, photos, `live`). The boutique sees the change in its app. */
adminDressRoutes.patch('/:id', ...canManage, async (req, res) => {
  const body = parse(dressPatch, req.body);
  const d = await findDress({ id: parse(dressIdParam, req.params.id) });
  const pct = d.boutique.dressCommissionPct ?? (await defaultPct());
  const resolved = body.photos ? await resolvePhotos(body.photos, { type: 'admin', id: actor(req).id }, photosOf(d)) : null;
  const priceChanged = body.vendorPrice !== undefined || body.mrp !== undefined;
  const { photos: _p, mrp: _m, ...rest } = body;
  const row = await prisma.dress.update({
    where: { id: d.id },
    data: {
      ...rest,
      ...(priceChanged ? { mrp: mrpFor({ vendorPrice: body.vendorPrice ?? d.vendorPrice, mrp: body.mrp === undefined ? d.mrp : body.mrp }, pct) } : {}),
      ...(resolved ? { photos: resolved.photos } : {}),
    },
    include: dressInclude,
  });
  if (resolved) await dropPhotos(resolved.dropped);
  const keys = Object.keys(body);
  const message = keys.length === 1 && keys[0] === 'live' ? (row.live ? Messages.dressShown(row.name) : Messages.dressHidden(row.name)) : Messages.dressSaved(row.name);
  await logActivity(actor(req), { action: 'dress.update', entityType: 'dress', entityId: d.id, summary: `${message.replace(/\.$/, '')} (${d.boutique.name})` });
  ok(res, partnerDressView(row, await defaultPct()), message);
});

adminDressRoutes.post('/:id/approve', ...canManage, async (req, res) => {
  const d = await findDress({ id: parse(dressIdParam, req.params.id) });
  if (d.approval === 'approved') throw badRequest(Messages.dressAlreadyApproved, 'already_approved');
  const row = await prisma.dress.update({ where: { id: d.id }, data: { approval: 'approved', rejectReason: null }, include: dressInclude });
  await logActivity(actor(req), { action: 'dress.approve', entityType: 'dress', entityId: d.id, summary: `Approved ${d.name} (${d.boutique.name})` });
  announceDress(d.id, 'approved');
  ok(res, partnerDressView(row, await defaultPct()), Messages.dressApproved(d.name));
});

adminDressRoutes.post('/:id/reject', ...canManage, async (req, res) => {
  const { reason } = parse(rejectDressBody, req.body);
  const d = await findDress({ id: parse(dressIdParam, req.params.id) });
  const row = await prisma.dress.update({ where: { id: d.id }, data: { approval: 'rejected', rejectReason: reason }, include: dressInclude });
  await logActivity(actor(req), { action: 'dress.reject', entityType: 'dress', entityId: d.id, summary: `Rejected ${d.name} (${d.boutique.name}): ${reason}` });
  announceDress(d.id, 'rejected');
  ok(res, partnerDressView(row, await defaultPct()), Messages.dressRejected(d.name));
});

adminDressRoutes.delete('/:id', ...canManage, async (req, res) => {
  const d = await findDress({ id: parse(dressIdParam, req.params.id) });
  await prisma.dress.delete({ where: { id: d.id } });
  await dropPhotos(photosOf(d));
  await logActivity(actor(req), { action: 'dress.remove', entityType: 'dress', entityId: d.id, summary: `Removed ${d.name} (${d.boutique.name})` });
  done(res, Messages.dressRemoved(d.name));
});

/* ─── Dress orders ───────────────────────────────────────────── */

const ORDER_STATUSES = ['unpaid', 'placed', 'packed', 'shipped', 'delivered', 'cancelled'] as const;

/**
 * ?status=placed,packed|open&boutiqueId=&customerId=&search=&from=&to=&sort= — 15 a page, newest first.
 * Unpaid checkouts are left out unless asked for.
 */
adminDressOrderRoutes.get('/', ...canViewOrders, async (req, res) => {
  const q = parse(dressOrderListParams, req.query);
  const when = dateRange(q);
  const asked: (typeof ORDER_STATUSES)[number][] | undefined = q.status === 'open' ? ['placed', 'packed', 'shipped'] : q.status?.split(',').filter((s): s is (typeof ORDER_STATUSES)[number] => (ORDER_STATUSES as readonly string[]).includes(s));
  const where: Prisma.DressOrderWhereInput = {
    status: asked?.length ? { in: asked } : { not: 'unpaid' },
    ...(q.boutiqueId ? { lines: { some: { boutiqueId: q.boutiqueId } } } : {}),
    ...(q.customerId ? { customerId: q.customerId } : {}),
    ...(when ? { createdAt: when } : {}),
    ...(q.search
      ? { OR: [{ id: { contains: q.search } }, { customer: { name: { contains: q.search } } }, { customer: { phone: { contains: q.search.replace(/\D/g, '') || q.search } } }, { lines: { some: { name: { contains: q.search } } } }, { lines: { some: { boutique: { name: { contains: q.search } } } } }] }
      : {}),
  };
  const [rows, total] = await Promise.all([
    prisma.dressOrder.findMany({ where, include: dressOrderInclude, orderBy: sortBy(q.sort, ['createdAt', 'total'], { createdAt: 'desc' }), ...pageArgs(q) }),
    prisma.dressOrder.count({ where }),
  ]);
  page(res, rows.map(o => dressOrderView(o, 'admin')), pageMeta(q, total));
});

adminDressOrderRoutes.get('/:id', ...canViewOrders, async (req, res) => {
  ok(res, dressOrderView(await findDressOrder({ id: parse(dressOrderIdParam, req.params.id) }), 'admin'));
});

/** { action: assignAgent {agentId} | packed | pickedUp | delivered | cancel {reason, refund?} } */
adminDressOrderRoutes.post('/:id/actions', ...canManageOrders, async (req, res) => {
  const body = parse(adminDressActionBody, req.body);
  const order = await findDressOrder({ id: parse(dressOrderIdParam, req.params.id) });
  let message: string;
  switch (body.action) {
    case 'assignAgent': {
      if (!['placed', 'packed'].includes(order.status)) throw badRequest(Messages.dressOrderMovedOn, 'order_status');
      await assertDeliveryPartnersOn();
      const agent = await prisma.deliveryAgent.findFirst({ where: { id: body.agentId, active: true } });
      if (!agent) throw notFound(Messages.agentNotFound);
      await prisma.dressOrder.update({ where: { id: order.id }, data: { agentId: agent.id } });
      liveDressOrder(order.id);
      message = Messages.dressAgentAssigned(order.id, agent.name);
      break;
    }
    case 'packed':
      await adminDressStep(order, 'packed');
      message = Messages.dressAllPacked(order.id);
      break;
    case 'pickedUp':
      await adminDressStep(order, 'pickedUp');
      message = Messages.dressPickedUp(order.id);
      break;
    case 'delivered':
      await adminDressStep(order, 'delivered');
      message = Messages.dressDelivered(order.id, order.earning);
      break;
    case 'cancel': {
      const left = await cancelDressOrder(order, { type: 'admin', id: actor(req).id }, body.reason);
      const amount = Math.min(left, body.refund ?? left);
      const r = amount > 0 ? await refundOrder(order.id, amount, body.reason, actor(req).id, 'dress') : { refunded: 0, failed: 0 };
      message = r.failed > 0 ? Messages.orderCancelledRefundFailed(order.id, r.failed) : r.refunded > 0 ? Messages.dressOrderCancelled(order.id, r.refunded) : Messages.dressOrderCancelledNoRefund(order.id);
      break;
    }
  }
  await logActivity(actor(req), { action: `dressOrder.${body.action}`, entityType: 'dressOrder', entityId: order.id, summary: `${message.replace(/\.$/, '')} (by the admin)` });
  ok(res, dressOrderView(await findDressOrder({ id: order.id }), 'admin'), message);
});
