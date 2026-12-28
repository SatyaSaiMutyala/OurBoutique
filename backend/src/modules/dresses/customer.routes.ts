import { Router, type Request } from 'express';
import { prisma } from '../../db/prisma.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { conflict } from '../../lib/ApiError.js';
import { pageArgs, pageMeta } from '../../lib/list.js';
import { Messages } from '../../lib/messages.js';
import { created, ok, page } from '../../lib/respond.js';
import { parse } from '../../lib/validate.js';
import { actor, authenticate } from '../../middlewares/auth.js';
import { logActivity } from '../../services/activity.js';
import { verifyBody } from '../orders/orders.schemas.js';
import { refundOrder, startDressCheckout, verifyCheckout } from '../payments/payments.service.js';
import { cancelDressBody, dressOrderBody, dressOrderIdParam, dressOrderListParams } from './dresses.schemas.js';
import { cancelDressOrder, createDressOrder, dressOrderInclude, dressOrderView, findDressOrder } from './dresses.service.js';

/**
 * /api/me/dress-orders — the customer's dress orders (website + customer app). She pays up front:
 * POST / makes the order from her bag and opens the checkout; verify places it.
 */
export const customerDressOrderRoutes = Router();
customerDressOrderRoutes.use(authenticate('customer'));

const me = (req: Request) => actor(req).id;
const by = (req: Request) => ({ type: 'customer' as const, id: me(req) });
const mine = (req: Request) => findDressOrder({ id: parse(dressOrderIdParam, req.params.id), customerId: me(req) });
const customerOf = (id: string) => prisma.customer.findUniqueOrThrow({ where: { id }, select: { name: true, phone: true, email: true } });

/** ?status=active|past — paid orders, newest first (a checkout she didn't finish isn't listed). */
customerDressOrderRoutes.get('/', async (req, res) => {
  const q = parse(dressOrderListParams, req.query);
  const where: Prisma.DressOrderWhereInput = {
    customerId: me(req),
    status: q.status === 'active' ? { in: ['placed', 'packed', 'shipped'] } : q.status === 'past' ? { in: ['delivered', 'cancelled'] } : { not: 'unpaid' },
    // A sold-out checkout that never went through stays off her list.
    NOT: { status: 'cancelled', placedAt: null },
  };
  const [rows, total] = await Promise.all([
    prisma.dressOrder.findMany({ where, include: dressOrderInclude, orderBy: { createdAt: 'desc' }, ...pageArgs(q) }),
    prisma.dressOrder.count({ where }),
  ]);
  page(res, rows.map(o => dressOrderView(o, 'customer')), pageMeta(q, total));
});

customerDressOrderRoutes.get('/:id', async (req, res) => {
  ok(res, dressOrderView(await mine(req), 'customer'));
});

/** The bag (or one dress, "Buy Now") at checkout: priced here, then the Razorpay checkout opens. */
customerDressOrderRoutes.post('/', async (req, res) => {
  const body = parse(dressOrderBody, req.body);
  const id = await createDressOrder(me(req), body);
  const order = await findDressOrder({ id });
  const checkout = await startDressCheckout(order, await customerOf(me(req)));
  created(res, { order: dressOrderView(order, 'customer'), checkout });
});

/** The checkout again (she closed it without paying). */
customerDressOrderRoutes.post('/:id/checkout', async (req, res) => {
  const order = await mine(req);
  ok(res, await startDressCheckout(order, await customerOf(me(req))));
});

/** Back from the checkout: Razorpay's signature is checked, then the stock is taken and the order placed. */
customerDressOrderRoutes.post('/:id/checkout/verify', async (req, res) => {
  const body = parse(verifyBody, req.body);
  const order = await mine(req);
  const { outcome } = await verifyCheckout({ dressOrderId: order.id }, body, by(req));
  const fresh = await findDressOrder({ id: order.id });
  if (outcome === 'applied') {
    await logActivity(actor(req), { action: 'dress.order', entityType: 'dressOrder', entityId: order.id, summary: `${fresh.customer.name ?? 'A customer'} bought ${order.id} (₹${order.total.toLocaleString('en-IN')})` });
  }
  const message =
    fresh.status === 'cancelled' && !fresh.placedAt ? Messages.dressSoldOutRefund(order.id) : outcome === 'refunded' ? Messages.dressPaidAfterCancel(order.id) : Messages.dressOrderPlaced(order.id);
  ok(res, dressOrderView(fresh, 'customer'), message);
});

/** Before any boutique packs it: cancelled and refunded in full. */
customerDressOrderRoutes.post('/:id/cancel', async (req, res) => {
  const { reason } = parse(cancelDressBody, req.body ?? {});
  const order = await mine(req);
  if (order.status !== 'placed' || order.lines.some(l => l.packedAt)) throw conflict(Messages.dressOrderCantCancel, 'order_status');
  const refundable = await cancelDressOrder(order, by(req), reason || 'Cancelled by the customer');
  const r = refundable > 0 ? await refundOrder(order.id, refundable, reason || 'Cancelled by the customer', null, 'dress') : { refunded: 0, failed: 0 };
  ok(res, dressOrderView(await findDressOrder({ id: order.id }), 'customer'), r.refunded > 0 ? Messages.dressOrderCancelled(order.id, r.refunded) : Messages.dressOrderCancelledNoRefund(order.id));
});
