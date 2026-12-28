import { Router, type Request } from 'express';
import { prisma } from '../../db/prisma.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { notFound } from '../../lib/ApiError.js';
import { pageArgs, pageMeta } from '../../lib/list.js';
import { Messages } from '../../lib/messages.js';
import { ok, page } from '../../lib/respond.js';
import { parse } from '../../lib/validate.js';
import { actor, authenticate, requireActivePartner } from '../../middlewares/auth.js';
import { platformSettings } from '../../services/settings.js';
import { reachTrip, startTrip, stopTrip } from '../trips/trips.service.js';
import { tripPointBody } from '../trips/trips.schemas.js';
import { acceptOrder, assertVisitCode, handOver, rejectOrder, setWorkStage, submitMeasurements } from './actions.js';
import { handoverBody, measurementsBody, orderIdParam, partnerListParams, rejectBody, stageBody, visitCodeBody } from './orders.schemas.js';
import { agentView, findOrder, orderInclude, orderView, workLabel } from './orders.service.js';

/**
 * /api/partner/orders — the boutique's tailoring orders (partner app). Only an approved boutique has
 * orders. The customer's number and visit code are never sent here: the tailor asks for the code at the door.
 */
export const partnerOrderRoutes = Router();
partnerOrderRoutes.use(authenticate('partner'), requireActivePartner());

/** Delivery partners the boutique can hand a finished order to. */
export const partnerAgentRoutes = Router();
partnerAgentRoutes.use(authenticate('partner'), requireActivePartner());
partnerAgentRoutes.get('/', async (_req, res) => {
  // Switched off: nobody to hand an order to, the boutique delivers it itself.
  if (!(await platformSettings()).deliveryPartners) return ok(res, []);
  const rows = await prisma.deliveryAgent.findMany({ where: { active: true }, orderBy: { name: 'asc' } });
  ok(res, rows.map(agentView));
});

async function myBoutique(req: Request) {
  const b = await prisma.boutique.findUnique({ where: { partnerId: actor(req).id }, select: { id: true, ownerName: true } });
  if (!b) throw notFound(Messages.boutiqueMissing);
  return b;
}
const idOf = (req: Request) => parse(orderIdParam, req.params.id);
const by = (req: Request) => ({ type: 'partner' as const, id: actor(req).id });
async function mine(req: Request) {
  const b = await myBoutique(req);
  return findOrder({ id: idOf(req), boutiqueId: b.id });
}
const answer = async (id: string, message?: string) => ({ data: orderView(await findOrder({ id }), 'partner'), message });

/** ?status=request,accepted&search=&page=&limit= — newest first. `search` finds an order id or the customer's name. */
partnerOrderRoutes.get('/', async (req, res) => {
  const q = parse(partnerListParams, req.query);
  const b = await myBoutique(req);
  const where: Prisma.OrderWhereInput = {
    boutiqueId: b.id,
    ...(q.status?.length ? { status: { in: q.status } } : {}),
    ...(q.search ? { OR: [{ id: { contains: q.search } }, { customer: { name: { contains: q.search } } }] } : {}),
  };
  const [rows, total] = await Promise.all([
    prisma.order.findMany({ where, include: orderInclude, orderBy: { createdAt: 'desc' }, ...pageArgs(q) }),
    prisma.order.count({ where }),
  ]);
  page(res, rows.map(o => orderView(o, 'partner')), pageMeta(q, total));
});

partnerOrderRoutes.get('/:id', async (req, res) => {
  ok(res, orderView(await mine(req), 'partner'));
});

partnerOrderRoutes.post('/:id/accept', async (req, res) => {
  const order = await mine(req);
  await acceptOrder(order, by(req));
  const { data } = await answer(order.id);
  ok(res, data, Messages.orderAccepted(order.id));
});

partnerOrderRoutes.post('/:id/reject', async (req, res) => {
  const { reason } = parse(rejectBody, req.body);
  const order = await mine(req);
  await rejectOrder(order, by(req), reason);
  const { data } = await answer(order.id);
  ok(res, data, Messages.orderRejected(order.id));
});

/** Checks the code at the door before measuring (nothing changes yet). */
partnerOrderRoutes.post('/:id/visit-code', async (req, res) => {
  const { code } = parse(visitCodeBody, req.body);
  const order = await mine(req);
  assertVisitCode(order, code);
  ok(res, { matched: true }, Messages.visitCodeOk);
});

/** Measurements, fabric and any custom design price → the final bill; the customer pays the advance. */
partnerOrderRoutes.post('/:id/measurements', async (req, res) => {
  const body = parse(measurementsBody, req.body);
  const b = await myBoutique(req);
  const order = await findOrder({ id: idOf(req), boutiqueId: b.id });
  const quote = await submitMeasurements(order, by(req), body, b.ownerName);
  const { data } = await answer(order.id);
  ok(res, data, Messages.measurementsSaved(order.customer.name ?? 'The customer', quote.advance));
});

partnerOrderRoutes.post('/:id/stage', async (req, res) => {
  const { status } = parse(stageBody, req.body);
  const order = await mine(req);
  await setWorkStage(order, by(req), status);
  const { data } = await answer(order.id);
  ok(res, data, Messages.stageUpdated(workLabel(status)));
});

partnerOrderRoutes.post('/:id/handover', async (req, res) => {
  const body = parse(handoverBody, req.body);
  const order = await mine(req);
  const agent = await handOver(order, by(req), body.by === 'agent' ? body.agentId : null);
  const { data } = await answer(order.id);
  ok(res, data, agent ? Messages.handedOverAgent(agent) : Messages.handedOverSelf);
});

/* ─── Live trips (contract/trips.ts) ─────────────────────────── */

const tripOrder = (req: Request, o: Awaited<ReturnType<typeof mine>>) => ({ ...o, boutique: { partnerId: actor(req).id } });
const firstName = (name: string | null) => name?.trim().split(/\s+/)[0] || 'The customer';

/** "Start trip": the visit or the delivery. Answers the order and the trip token for the background service. */
partnerOrderRoutes.post('/:id/trip', async (req, res) => {
  const order = await mine(req);
  const { token, kind } = await startTrip(tripOrder(req, order));
  const { data } = await answer(order.id);
  const name = firstName(order.customer.name);
  ok(res, { order: data, tripToken: token }, kind === 'visit' ? Messages.tripStartedVisit(name) : Messages.tripStartedDelivery(name));
});

/** "Reached": within 200 m of her pin. `{ lat, lng, accuracy }` from the phone. */
partnerOrderRoutes.post('/:id/trip/reached', async (req, res) => {
  const here = parse(tripPointBody.partial(), req.body ?? {});
  const order = await mine(req);
  await reachTrip(tripOrder(req, order), here);
  const { data } = await answer(order.id);
  ok(res, data, Messages.tripReached(firstName(order.customer.name)));
});

/** The boutique ends the trip without reaching her. */
partnerOrderRoutes.post('/:id/trip/stop', async (req, res) => {
  const order = await mine(req);
  await stopTrip(order.id);
  const { data } = await answer(order.id);
  ok(res, data, Messages.tripStopped);
});
