import { Router, type Request } from 'express';
import { prisma } from '../../db/prisma.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { badRequest, conflict, notFound } from '../../lib/ApiError.js';
import { dateRange, pageArgs, pageMeta, sortBy } from '../../lib/list.js';
import { Messages } from '../../lib/messages.js';
import { created, ok, page } from '../../lib/respond.js';
import { parse } from '../../lib/validate.js';
import { z } from '../../lib/zod.js';
import { actor, authenticate, requireAccess, requireAnyAccess } from '../../middlewares/auth.js';
import { logActivity } from '../../services/activity.js';
import { assertDeliveryPartnersOn, platformSettings } from '../../services/settings.js';
import { acceptOrder, adminCancel, handOver, recordDelivery, rejectOrder, setWorkStage } from './actions.js';
import { recordOfflinePayment } from '../payments/payments.service.js';
import { adminActionBody, adminListParams, agentBody, agentListParams, agentPatch, orderIdParam } from './orders.schemas.js';
import { agentView, assertVisitSlot, dateLabel, findOrder, moveOrder, nextOrFail, orderInclude, orderView, workLabel } from './orders.service.js';
import { announceReschedule } from '../../services/announce.js';
import { liveOrder } from '../../realtime/live.js';

/** /api/admin/orders — admin panel → Tailoring orders. Everyone can look; managers step in. */
export const adminOrderRoutes = Router();
const canView = [authenticate('admin'), requireAccess('orders')];

const idOf = (req: Request) => parse(orderIdParam, req.params.id);
const by = (req: Request) => ({ type: 'admin' as const, id: actor(req).id });

/** Order id, customer name or number, or boutique name. */
function orderSearch(search: string | undefined): Prisma.OrderWhereInput | undefined {
  if (!search) return undefined;
  const digits = search.replace(/\D/g, '');
  const or: Prisma.OrderWhereInput[] = [{ id: { contains: search } }, { customer: { name: { contains: search } } }, { boutique: { name: { contains: search } } }];
  if (digits.length >= 4 && /^[\d\s+()-]+$/.test(search)) or.push({ customer: { phone: { contains: digits.length === 12 ? digits.slice(2) : digits } } });
  return { OR: or };
}

/** ?status=request,accepted&boutiqueId=&customerId=&speed=standard|fastrack&search=&from=&to=&sort=&page=&limit= (15 a page, newest first). */
adminOrderRoutes.get('/', ...canView, async (req, res) => {
  const q = parse(adminListParams, req.query);
  const booked = dateRange(q);
  const where: Prisma.OrderWhereInput = {
    ...(q.status?.length ? { status: { in: q.status } } : {}),
    ...(q.boutiqueId ? { boutiqueId: q.boutiqueId } : {}),
    ...(q.customerId ? { customerId: q.customerId } : {}),
    ...(q.speed ? { fastrack: q.speed === 'fastrack' } : {}),
    ...(booked ? { createdAt: booked } : {}),
    ...orderSearch(q.search),
  };
  const [rows, total] = await Promise.all([
    prisma.order.findMany({ where, include: orderInclude, orderBy: sortBy(q.sort, ['createdAt', 'customerTotal', 'visitDate'], { createdAt: 'desc' }), ...pageArgs(q) }),
    prisma.order.count({ where }),
  ]);
  page(res, rows.map(o => orderView(o, 'admin')), pageMeta(q, total));
});

/** For the menu badge: new requests no boutique has answered yet. */
adminOrderRoutes.get('/open-count', ...canView, async (_req, res) => {
  ok(res, { requests: await prisma.order.count({ where: { status: 'request' } }) });
});

adminOrderRoutes.get('/:id', ...canView, async (req, res) => {
  ok(res, orderView(await findOrder({ id: idOf(req) }), 'admin'));
});

/** The admin steps in on any order: the same rules as the apps, with a sentence for the snackbar. */
adminOrderRoutes.post('/:id/actions', authenticate('admin'), requireAccess('orders', 'edit'), async (req, res) => {
  const body = parse(adminActionBody, req.body);
  const who = actor(req);
  const order = await findOrder({ id: idOf(req) });
  let message = Messages.adminOrderSaved(order.id);
  switch (body.action) {
    case 'accept':
      await acceptOrder(order, by(req));
      message = Messages.orderAccepted(order.id);
      break;
    case 'reject':
      await rejectOrder(order, by(req), body.reason);
      message = Messages.orderRejected(order.id);
      break;
    case 'cancel': {
      const r = await adminCancel(order, by(req), body.reason, body.refund);
      message = r.failed ? Messages.orderCancelledRefundFailed(order.id, r.failed) : r.refunded ? Messages.orderCancelledRefund(order.id, r.refunded) : Messages.orderCancelled(order.id);
      break;
    }
    case 'reschedule':
      if (order.status !== 'request' && order.status !== 'accepted') throw conflict(Messages.visitCantReschedule, 'order_status');
      assertVisitSlot(await platformSettings(), body.date, body.time);
      await prisma.order.update({ where: { id: order.id }, data: { visitDate: body.date, visitTime: body.time } });
      announceReschedule(order.id, 'admin');
      message = Messages.visitRescheduled(dateLabel(body.date), body.time);
      break;
    case 'stage':
      await setWorkStage(order, by(req), body.status);
      message = Messages.stageUpdated(workLabel(body.status));
      break;
    case 'handover': {
      const agent = await handOver(order, by(req), body.agentId);
      message = agent ? Messages.handedOverAgent(agent) : Messages.handedOverSelf;
      break;
    }
    case 'assignAgent': {
      // A different delivery partner for an order already on its way.
      if (order.status !== 'outForDelivery' && order.status !== 'ready') throw conflict(Messages.orderMovedOn, 'order_status');
      await assertDeliveryPartnersOn();
      if (order.status === 'ready') {
        const agent = await handOver(order, by(req), body.agentId);
        message = Messages.handedOverAgent(agent ?? '');
      } else {
        const agent = await prisma.deliveryAgent.findUnique({ where: { id: body.agentId } });
        if (!agent) throw badRequest(Messages.agentNotFound, 'agent_not_found');
        if (!agent.active) throw badRequest(Messages.agentInactive(agent.name), 'agent_inactive');
        await prisma.order.update({ where: { id: order.id }, data: { handoverBy: 'agent', deliveryAgentId: agent.id } });
        message = Messages.handedOverAgent(agent.name);
      }
      break;
    }
    case 'advancePaid': {
      const next = nextOrFail(order.status, { type: 'customerPay' }, Messages.nothingToPay);
      const via = body.via ?? 'Recorded by admin';
      await prisma.$transaction(async tx => {
        await moveOrder(tx, order, next, by(req), { advancePaidAt: new Date(), advanceMethod: via }, 'Advance recorded by the admin');
        await recordOfflinePayment(tx, order, 'advance', order.advance, 'manual', via, who.id);
      });
      message = Messages.advancePaid(order.advance);
      break;
    }
    case 'balancePaid':
      if (order.status !== 'outForDelivery') throw conflict(Messages.nothingToPay, 'order_status');
      if (order.balancePaidAt) throw badRequest(Messages.balanceAlreadyPaid, 'already_paid');
      await prisma.$transaction(async tx => {
        await tx.order.update({ where: { id: order.id }, data: { balanceMethod: body.method, balancePaidAt: new Date() } });
        await recordOfflinePayment(tx, order, 'balance', order.balance, body.method === 'cash' ? 'cash' : 'manual', body.method === 'cash' ? 'Cash' : 'Recorded by admin', who.id);
      });
      message = body.method === 'cash' ? Messages.adminCashCollected(order.id, order.balance) : Messages.balancePaid(order.balance);
      break;
    case 'delivered':
      await recordDelivery(await findOrder({ id: order.id }), by(req));
      message = Messages.deliveryConfirmed;
      break;
  }
  await logActivity(who, { action: `order.${body.action}`, entityType: 'order', entityId: order.id, summary: `${message} (by the admin)` });
  // Every action changes something the customer and the boutique see (a visit, a payment, the delivery).
  liveOrder(order.id);
  ok(res, orderView(await findOrder({ id: order.id }), 'admin'), message);
});

/* ─── Delivery partners ──────────────────────────────────────── */

/** /api/admin/delivery-agents — admin panel → Delivery partners. */
export const adminAgentRoutes = Router();
const canManageAgents = [authenticate('admin'), requireAccess('deliveryPartners', 'edit')];
/** The list: the Delivery partners page, and the order page's "who delivers?" picker. */
const canListAgents = [authenticate('admin'), requireAnyAccess(['deliveryPartners', 'view'], ['orders', 'edit'])];
const agentId = (req: Request) => parse(z.string().max(40), req.params.id);

async function assertAgentPhoneFree(phone: string, exceptId?: string) {
  const other = await prisma.deliveryAgent.findUnique({ where: { phone }, select: { id: true } });
  if (other && other.id !== exceptId) throw conflict(Messages.agentPhoneTaken, 'phone_taken');
}

adminAgentRoutes.get('/', ...canListAgents, async (req, res) => {
  const q = parse(agentListParams, req.query);
  const where: Prisma.DeliveryAgentWhereInput = {
    ...(q.active ? { active: q.active === 'yes' } : {}),
    ...(q.search ? { OR: [{ name: { contains: q.search } }, { area: { contains: q.search } }, { phone: { contains: q.search.replace(/\D/g, '') || q.search } }] } : {}),
  };
  const [rows, total] = await Promise.all([
    prisma.deliveryAgent.findMany({ where, orderBy: sortBy(q.sort, ['name', 'createdAt'], { name: 'asc' }), ...pageArgs(q) }),
    prisma.deliveryAgent.count({ where }),
  ]);
  page(res, rows.map(agentView), pageMeta(q, total));
});

adminAgentRoutes.post('/', ...canManageAgents, async (req, res) => {
  const body = parse(agentBody, req.body);
  await assertAgentPhoneFree(body.phone);
  const row = await prisma.deliveryAgent.create({ data: body });
  await logActivity(actor(req), { action: 'agent.add', entityType: 'deliveryAgent', entityId: row.id, summary: `Added delivery partner ${row.name}` });
  created(res, agentView(row), Messages.agentAdded(row.name));
});

adminAgentRoutes.patch('/:id', ...canManageAgents, async (req, res) => {
  const body = parse(agentPatch, req.body);
  const id = agentId(req);
  if (body.phone) await assertAgentPhoneFree(body.phone, id);
  const exists = await prisma.deliveryAgent.findUnique({ where: { id }, select: { id: true } });
  if (!exists) throw notFound(Messages.agentNotFound);
  const row = await prisma.deliveryAgent.update({ where: { id }, data: body });
  await logActivity(actor(req), { action: 'agent.update', entityType: 'deliveryAgent', entityId: row.id, summary: `Updated delivery partner ${row.name}` });
  ok(res, agentView(row), Messages.agentSaved(row.name));
});
