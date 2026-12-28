import { Router } from 'express';
import { prisma } from '../../db/prisma.js';
import { actor, authenticate } from '../../middlewares/auth.js';
import { dateRange, listQuery, pageArgs, pageMeta, searchWhere } from '../../lib/list.js';
import { done, ok, page } from '../../lib/respond.js';
import { parse } from '../../lib/validate.js';
import { z } from '../../lib/zod.js';

export const notificationsRoutes = Router();

const listParams = listQuery.extend({ unread: z.enum(['true', 'false']).optional() });

/** The signed-in account's notifications, newest first. */
notificationsRoutes.get('/', authenticate(), async (req, res) => {
  const me = actor(req);
  const q = parse(listParams, req.query);
  const where = {
    actorType: me.type,
    actorId: me.id,
    ...(q.unread === 'true' ? { readAt: null } : {}),
    ...(dateRange(q) ? { createdAt: dateRange(q) } : {}),
    ...searchWhere(q.search, ['title', 'body']),
  };
  const [items, total] = await Promise.all([
    prisma.notification.findMany({ where, orderBy: { createdAt: 'desc' }, ...pageArgs(q), select: { id: true, title: true, body: true, data: true, readAt: true, createdAt: true } }),
    prisma.notification.count({ where }),
  ]);
  page(res, items, pageMeta(q, total));
});

/** Badge count for the bell icon. */
notificationsRoutes.get('/unread-count', authenticate(), async (req, res) => {
  const me = actor(req);
  ok(res, { unread: await prisma.notification.count({ where: { actorType: me.type, actorId: me.id, readAt: null } }) });
});

notificationsRoutes.post('/read-all', authenticate(), async (req, res) => {
  const me = actor(req);
  await prisma.notification.updateMany({ where: { actorType: me.type, actorId: me.id, readAt: null }, data: { readAt: new Date() } });
  done(res, 'All notifications marked as read.');
});

notificationsRoutes.post('/:id/read', authenticate(), async (req, res) => {
  const me = actor(req);
  await prisma.notification.updateMany({ where: { id: String(req.params.id), actorType: me.type, actorId: me.id, readAt: null }, data: { readAt: new Date() } });
  done(res, 'Marked as read.');
});
