import { Router } from 'express';
import { BROADCAST_AUDIENCES, BROADCAST_LIMITS, type BroadcastView } from '../../contract/index.js';
import { prisma } from '../../db/prisma.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { badRequest } from '../../lib/ApiError.js';
import { dateRange, listQuery, pageArgs, pageMeta, searchWhere } from '../../lib/list.js';
import { Messages } from '../../lib/messages.js';
import { created, ok, page } from '../../lib/respond.js';
import { parse } from '../../lib/validate.js';
import { z } from '../../lib/zod.js';
import { actor, authenticate, requireAccess } from '../../middlewares/auth.js';
import { logActivity } from '../../services/activity.js';
import { afterResponse } from '../../services/afterResponse.js';
import { notifyEveryone } from '../../services/notify.js';

/**
 * /api/admin/broadcasts — admin → Send notification: one message to every customer's and/or boutique's
 * phone (and their in-app list), sent once when the admin presses Send. Nothing is scheduled.
 */
export const adminBroadcastRoutes = Router();

const { titleMin, titleMax, bodyMin, bodyMax } = BROADCAST_LIMITS;
const audience = z.enum(BROADCAST_AUDIENCES as unknown as [string, ...string[]]);
const listParams = listQuery.extend({ audience: z.preprocess(v => (v === '' ? undefined : v), audience.optional()) });
const sendBody = z
  .object({
    audience,
    title: z.string({ error: Messages.broadcastTitle(titleMin, titleMax) }).trim().min(titleMin, Messages.broadcastTitle(titleMin, titleMax)).max(titleMax, Messages.broadcastTitle(titleMin, titleMax)),
    body: z.string({ error: Messages.broadcastBody(bodyMin, bodyMax) }).trim().min(bodyMin, Messages.broadcastBody(bodyMin, bodyMax)).max(bodyMax, Messages.broadcastBody(bodyMin, bodyMax)),
  })
  .strict();

type Row = Prisma.BroadcastGetPayload<object>;
const view = (b: Row): BroadcastView => ({ id: b.id, audience: b.audience, title: b.title, body: b.body, reach: b.reach, sentBy: b.sentByName, sentAt: b.createdAt.toISOString() });

/** ?search=&audience=customers|boutiques|everyone&from=&to= — newest first, 15 a page. */
adminBroadcastRoutes.get('/', authenticate('admin'), requireAccess('notifications'), async (req, res) => {
  const q = parse(listParams, req.query);
  const when = dateRange(q);
  const where: Prisma.BroadcastWhereInput = {
    ...(q.audience ? { audience: q.audience as Row['audience'] } : {}),
    ...(when ? { createdAt: when } : {}),
    ...searchWhere(q.search, ['title', 'body']),
  };
  const [rows, total] = await Promise.all([prisma.broadcast.findMany({ where, orderBy: { createdAt: 'desc' }, ...pageArgs(q) }), prisma.broadcast.count({ where })]);
  page(res, rows.map(view), pageMeta(q, total));
});

/** How many people each audience reaches now (the form shows it). */
adminBroadcastRoutes.get('/reach', authenticate('admin'), requireAccess('notifications'), async (_req, res) => {
  const [customers, boutiques] = await Promise.all([prisma.customer.count({ where: { status: 'active' } }), prisma.partnerAccount.count({ where: { status: 'active' } })]);
  ok(res, { customers, boutiques, everyone: customers + boutiques });
});

adminBroadcastRoutes.post('/', authenticate('admin'), requireAccess('notifications', 'edit'), async (req, res) => {
  const body = parse(sendBody, req.body);
  const who = { customers: body.audience !== 'boutiques', partners: body.audience !== 'customers' };
  const [customers, boutiques] = await Promise.all([
    who.customers ? prisma.customer.count({ where: { status: 'active' } }) : 0,
    who.partners ? prisma.partnerAccount.count({ where: { status: 'active' } }) : 0,
  ]);
  const reach = customers + boutiques;
  if (reach === 0) throw badRequest(Messages.broadcastNobody, 'nobody');
  const me = actor(req);
  const admin = await prisma.adminUser.findUnique({ where: { id: me.id }, select: { name: true } });
  const row = await prisma.broadcast.create({
    data: { audience: body.audience as Row['audience'], title: body.title, body: body.body, reach, sentById: me.id, sentByName: admin?.name ?? 'Admin' },
  });
  // Written and pushed after the answer, so a big audience doesn't keep the admin waiting.
  afterResponse(async () => {
    await notifyEveryone(who, { title: body.title, body: body.body, data: { kind: 'broadcast', id: row.id } });
  });
  await logActivity(me, { action: 'broadcast.send', entityType: 'broadcast', entityId: row.id, summary: `Sent “${body.title}” to ${reach} ${body.audience}` });
  created(res, view(row), Messages.broadcastSent(reach));
});
