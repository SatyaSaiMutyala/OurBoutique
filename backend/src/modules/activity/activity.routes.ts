import { Router } from 'express';
import { prisma } from '../../db/prisma.js';
import { authenticate, requireAccess } from '../../middlewares/auth.js';
import { dateRange, listQuery, pageArgs, pageMeta, searchWhere, sortBy } from '../../lib/list.js';
import { page } from '../../lib/respond.js';
import { parse } from '../../lib/validate.js';
import { z } from '../../lib/zod.js';

export const activityRoutes = Router();

const listParams = listQuery.extend({
  actorType: z.enum(['customer', 'partner', 'admin']).optional(),
  actorId: z.string().max(32).optional(),
  entityType: z.string().max(40).optional(),
  entityId: z.string().max(40).optional(),
});

/** Admin panel → Admin users → Activity: who changed what. ?search=&actorType=&entityType=&entityId=&from=&to= */
activityRoutes.get('/', authenticate('admin'), requireAccess('activity'), async (req, res) => {
  const q = parse(listParams, req.query);
  const range = dateRange(q);
  const where = {
    ...(q.actorType ? { actorType: q.actorType } : {}),
    ...(q.actorId ? { actorId: q.actorId } : {}),
    ...(q.entityType ? { entityType: q.entityType } : {}),
    ...(q.entityId ? { entityId: q.entityId } : {}),
    ...(range ? { createdAt: range } : {}),
    ...searchWhere(q.search, ['actorName', 'summary', 'action', 'entityId']),
  };
  const [items, total] = await Promise.all([
    prisma.activityLog.findMany({ where, orderBy: sortBy(q.sort, ['createdAt', 'actorName', 'action'], { createdAt: 'desc' }), ...pageArgs(q) }),
    prisma.activityLog.count({ where }),
  ]);
  page(res, items, pageMeta(q, total));
});
