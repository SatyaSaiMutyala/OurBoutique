import { Router, type Request } from 'express';
import { canConfirmDelivery, canCustomerCancel, type OrderStatus } from '../../contract/index.js';
import { prisma } from '../../db/prisma.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { badRequest, conflict, invalid, notFound } from '../../lib/ApiError.js';
import { listQuery, pageArgs, pageMeta } from '../../lib/list.js';
import { Messages } from '../../lib/messages.js';
import { created, ok, page } from '../../lib/respond.js';
import { parse } from '../../lib/validate.js';
import { z } from '../../lib/zod.js';
import { actor, authenticate } from '../../middlewares/auth.js';
import { logActivity } from '../../services/activity.js';
import { platformSettings } from '../../services/settings.js';
import { LIVE } from '../boutiques/boutiques.service.js';
import { bookingBody, cancelBody, checkoutBody, confirmBody, couponCheckBody, orderIdParam, payBody, rateBody, rescheduleBody, verifyBody } from './orders.schemas.js';
import { startCheckout, verifyCheckout } from '../payments/payments.service.js';
import {
  assertVisitSlot,
  billColumns,
  couponFor,
  dateLabel,
  findOrder,
  moveOrder,
  nextOrFail,
  nextOrderNumber,
  orderIdFor,
  orderInclude,
  orderView,
  priceItems,
  quoteFor,
  ratesOf,
  stitchingOf,
} from './orders.service.js';
import { recordDelivery } from './actions.js';
import { announceOrder, announceReschedule } from '../../services/announce.js';
import { giveScratchCard, lockCustomer, moveRewards } from '../../services/rewards.js';
import { refreshRating } from '../reviews/reviews.service.js';
import { liveOrder } from '../../realtime/live.js';

/**
 * /api/me/orders — the customer's tailoring orders (website + customer app). Booking is free; she pays
 * the advance after the tailor's measurements and the balance at delivery.
 */
export const customerOrderRoutes = Router();
customerOrderRoutes.use(authenticate('customer'));

const me = (req: Request) => actor(req).id;
const idOf = (req: Request) => parse(orderIdParam, req.params.id);
const mine = (req: Request) => findOrder({ id: idOf(req), customerId: me(req) });
const by = (req: Request) => ({ type: 'customer' as const, id: me(req) });

const ACTIVE: OrderStatus[] = ['request', 'accepted', 'awaitingPayment', 'fabricCollected', 'cutting', 'stitching', 'qualityCheck', 'ready', 'outForDelivery'];
const listParams = listQuery.extend({ status: z.preprocess(v => (v === '' ? undefined : v), z.enum(['active', 'past']).optional()) });

/** ?status=active|past&page=&limit= — newest first. */
customerOrderRoutes.get('/', async (req, res) => {
  const q = parse(listParams, req.query);
  const where: Prisma.OrderWhereInput = {
    customerId: me(req),
    ...(q.status === 'active' ? { status: { in: ACTIVE } } : q.status === 'past' ? { status: { notIn: ACTIVE } } : {}),
  };
  const [rows, total] = await Promise.all([
    prisma.order.findMany({ where, include: orderInclude, orderBy: { createdAt: 'desc' }, ...pageArgs(q) }),
    prisma.order.count({ where }),
  ]);
  page(res, rows.map(o => orderView(o, 'customer')), pageMeta(q, total));
});

/** Checks a coupon against the stitching amount before she books. */
customerOrderRoutes.post('/coupon', async (req, res) => {
  const { code, stitching } = parse(couponCheckBody, req.body);
  const { code: applied, amount } = await couponFor(code, me(req), stitching);
  ok(res, { code: applied, amount }, `${applied} applied · ₹${amount.toLocaleString('en-IN')} off.`);
});

customerOrderRoutes.get('/:id', async (req, res) => {
  ok(res, orderView(await mine(req), 'customer'));
});

/** Books for free. Every price is worked out here from the boutique's rate card. */
customerOrderRoutes.post('/', async (req, res) => {
  const body = parse(bookingBody, req.body);
  const customerId = me(req);
  const [settings, boutique, address] = await Promise.all([
    platformSettings(),
    prisma.boutique.findFirst({ where: { id: body.boutiqueId, ...LIVE }, select: { id: true, name: true, online: true, fastrack: true } }),
    prisma.customerAddress.findFirst({ where: { id: body.addressId, customerId } }),
  ]);
  if (!boutique) throw notFound(Messages.boutiqueNotFound);
  if (!boutique.online) throw badRequest(Messages.boutiqueNotTakingOrders(boutique.name), 'boutique_offline');
  if (!address) throw invalid({ addressId: Messages.addressNotFound }, Messages.addressNotFound);
  assertVisitSlot(settings, body.visit.date, body.visit.time);

  const items = await priceItems(boutique.id, body.items);
  const stitching = stitchingOf(items);
  const coupon = body.couponCode ? await couponFor(body.couponCode, customerId, stitching) : null;
  const fastrack = !!body.fastrack && boutique.fastrack;

  let referencePhoto: string | null = null;
  if (body.referencePhoto?.startsWith('asset:')) referencePhoto = body.referencePhoto;
  else if (body.referencePhoto) {
    const upload = await prisma.upload.findFirst({ where: { id: body.referencePhoto, ownerType: 'customer', ownerId: customerId, purpose: 'reference-photo' }, select: { url: true } });
    if (!upload) throw invalid({ referencePhoto: Messages.referencePhotoNotFound }, Messages.referencePhotoNotFound);
    referencePhoto = upload.url;
  }

  const visitAddress = [address.flat, address.line1, address.area].filter(Boolean).join(', ');
  // Two bookings at the same moment can't take the same number: try the next one.
  let orderId = '';
  for (let attempt = 0; ; attempt++) {
    try {
      orderId = await prisma.$transaction(async tx => {
        const number = await nextOrderNumber(tx);
        const id = orderIdFor(number);
        // Her rewards come off by themselves (read with her row locked, so two bookings can't use them twice).
        await lockCustomer(tx, customerId);
        const { rewardsBalance } = await tx.customer.findUniqueOrThrow({ where: { id: customerId }, select: { rewardsBalance: true } });
        const quote = quoteFor(items, { fastrack, coupon: coupon?.amount ?? 0, rewards: rewardsBalance }, ratesOf(settings));
        await tx.order.create({
          data: {
            id,
            number,
            customerId,
            boutiqueId: boutique.id,
            fastrack,
            couponCode: coupon?.code ?? null,
            referrerId: coupon?.referrerId ?? null,
            visitDate: body.visit.date,
            visitTime: body.visit.time,
            visitAddress,
            visitArea: address.area,
            visitLat: address.latitude,
            visitLng: address.longitude,
            referencePhoto,
            notes: body.notes ?? null,
            ...billColumns(quote),
            commissionPct: settings.commissionPct,
            items: { createMany: { data: items.map((it, sortOrder) => ({ ...it, sortOrder })) } },
            events: { create: { status: 'request', by: 'customer', actorId: customerId } },
          },
        });
        if (quote.rewards > 0) await moveRewards(tx, customerId, 'used', -quote.rewards, { orderId: id, note: 'Used on a booking' });
        return id;
      });
      break;
    } catch (err) {
      if ((err as { code?: string }).code !== 'P2002' || attempt >= 4) throw err;
    }
  }
  const order = await findOrder({ id: orderId });
  await logActivity(actor(req), { action: 'order.book', entityType: 'order', entityId: orderId, summary: `${order.customer.name ?? 'A customer'} booked ${orderId} with ${boutique.name}` });
  announceOrder(orderId, 'request', { type: 'customer' });
  liveOrder(orderId);
  created(res, orderView(order, 'customer'), Messages.orderBooked(orderId, boutique.name));
});

/** Free while the boutique hasn't measured yet (nothing has been paid). */
customerOrderRoutes.post('/:id/cancel', async (req, res) => {
  const { reason } = parse(cancelBody, req.body ?? {});
  const order = await mine(req);
  if (!canCustomerCancel(order.status)) throw conflict(Messages.orderCantCancel, 'order_status');
  const next = nextOrFail(order.status, { type: 'customerCancel' }, Messages.orderCantCancel);
  await prisma.$transaction(tx => moveOrder(tx, order, next, by(req), { cancelReason: reason ?? 'Cancelled by the customer', cancelledBy: 'customer' }, reason));
  ok(res, orderView(await findOrder({ id: order.id }), 'customer'), Messages.orderCancelled(order.id));
});

/** Moves the home visit (before the tailor arrives). */
customerOrderRoutes.post('/:id/reschedule', async (req, res) => {
  const visit = parse(rescheduleBody, req.body);
  const order = await mine(req);
  if (order.status !== 'request' && order.status !== 'accepted') throw conflict(Messages.visitCantReschedule, 'order_status');
  if (order.visitDate === visit.date && order.visitTime === visit.time) throw badRequest(Messages.visitSame, 'visit_same');
  assertVisitSlot(await platformSettings(), visit.date, visit.time);
  await prisma.order.update({ where: { id: order.id }, data: { visitDate: visit.date, visitTime: visit.time } });
  liveOrder(order.id);
  announceReschedule(order.id, 'customer');
  ok(res, orderView(await findOrder({ id: order.id }), 'customer'), Messages.visitRescheduled(dateLabel(visit.date), visit.time));
});

/**
 * Pay online: the server makes a Razorpay order and the app opens the checkout with it. The advance is
 * due after measurements, the balance once the order is out for delivery.
 */
customerOrderRoutes.post('/:id/checkout', async (req, res) => {
  const { part } = parse(checkoutBody, req.body);
  const order = await mine(req);
  const customer = await prisma.customer.findUniqueOrThrow({ where: { id: me(req) }, select: { name: true, phone: true, email: true } });
  ok(res, await startCheckout(order, part, customer));
});

/** Back from the checkout: Razorpay's signature is checked before anything changes. */
customerOrderRoutes.post('/:id/checkout/verify', async (req, res) => {
  const body = parse(verifyBody, req.body);
  const order = await mine(req);
  const { payment, outcome } = await verifyCheckout({ orderId: order.id }, body, by(req));
  const fresh = await findOrder({ id: order.id });
  const message =
    outcome === 'refunded'
      ? Messages.paymentAfterCancel(order.id)
      : payment.part === 'advance'
        ? Messages.advancePaid(payment.amount)
        : Messages.balancePaid(payment.amount);
  ok(res, orderView(fresh, 'customer'), message);
});

/** Cash for the balance at delivery (only when the admin allows it). Online payments use the checkout above. */
customerOrderRoutes.post('/:id/pay', async (req, res) => {
  const body = parse(payBody, req.body);
  if (body.part === 'advance' || body.method === 'online') throw badRequest(Messages.useCheckout, 'use_checkout');
  const order = await mine(req);
  if (order.status !== 'outForDelivery') throw conflict(Messages.nothingToPay, 'order_status');
  if (order.balancePaidAt) throw badRequest(Messages.balanceAlreadyPaid, 'already_paid');
  if (!(await platformSettings()).cashOnDelivery) throw badRequest(Messages.cashOff, 'cash_off');
  // Cash is collected at the door: it counts as paid when the delivery is confirmed.
  await prisma.order.update({ where: { id: order.id }, data: { balanceMethod: 'cash', balancePaidAt: null } });
  liveOrder(order.id);
  ok(res, orderView(await findOrder({ id: order.id }), 'customer'), Messages.balanceCash(order.balance));
});

/** She has the order: delivered (+ rating). The balance must be paid online or set to cash first. */
customerOrderRoutes.post('/:id/confirm-delivery', async (req, res) => {
  const body = parse(confirmBody, req.body ?? {});
  const order = await mine(req);
  if (!canConfirmDelivery(order.status, !!order.balanceMethod)) {
    if (order.status === 'outForDelivery') throw badRequest(Messages.confirmNeedsBalance, 'balance_due');
    throw conflict(Messages.orderMovedOn, 'order_status');
  }
  await recordDelivery(order, by(req), body.rating, body.review);
  ok(res, orderView(await findOrder({ id: order.id }), 'customer'), Messages.deliveryConfirmed);
});

/** A rating after delivery (or a changed one). */
customerOrderRoutes.post('/:id/rate', async (req, res) => {
  const { rating, review } = parse(rateBody, req.body);
  const order = await mine(req);
  if (order.status !== 'delivered') throw badRequest(Messages.ratingOnlyDelivered, 'order_status');
  await prisma.$transaction(async tx => {
    // A changed review keeps its date (and stays hidden if the team hid it).
    await tx.order.update({ where: { id: order.id }, data: { rating, review: review ?? null, reviewedAt: order.reviewedAt ?? new Date() } });
    await refreshRating(tx, order.boutiqueId);
    // The first rating of a delivered order gives a scratch card for her Rewards.
    await giveScratchCard(tx, order.customerId, order.id);
  });
  liveOrder(order.id);
  ok(res, orderView(await findOrder({ id: order.id }), 'customer'), Messages.ratingSaved);
});
