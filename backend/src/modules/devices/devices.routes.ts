import { Router } from 'express';
import { prisma } from '../../db/prisma.js';
import { actor, authenticate } from '../../middlewares/auth.js';
import { done, ok } from '../../lib/respond.js';
import { parse } from '../../lib/validate.js';
import { z } from '../../lib/zod.js';

export const devicesRoutes = Router();

const registerBody = z.object({
  token: z.string().trim().min(10).max(255),
  platform: z.enum(['ios', 'android', 'web']),
});

/**
 * Called by the apps after login (and when Firebase gives a new token). A token belongs to one
 * account at a time: signing in with another account on the same phone moves it over.
 */
devicesRoutes.post('/', authenticate(), async (req, res) => {
  const me = actor(req);
  const { token, platform } = parse(registerBody, req.body);
  const device = await prisma.device.upsert({
    where: { token },
    create: { token, platform, actorType: me.type, actorId: me.id },
    update: { platform, actorType: me.type, actorId: me.id, lastSeenAt: new Date() },
    select: { id: true, platform: true, lastSeenAt: true },
  });
  ok(res, device);
});

/** Stop push notifications on this device. */
devicesRoutes.delete('/:token', authenticate(), async (req, res) => {
  const me = actor(req);
  await prisma.device.deleteMany({ where: { token: String(req.params.token), actorType: me.type, actorId: me.id } });
  done(res, 'Notifications are off on this device.');
});
