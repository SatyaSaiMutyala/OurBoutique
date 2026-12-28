import { Router } from 'express';
import { prisma } from '../../db/prisma.js';
import { HttpStatus } from '../../lib/httpStatus.js';
import { Messages } from '../../lib/messages.js';

export const healthRoutes = Router();

/** Is the API process up? (Load balancer / uptime checks.) */
healthRoutes.get('/', (_req, res) => {
  res.json({ status: 'ok', uptime: Math.round(process.uptime()), time: new Date().toISOString() });
});

/** Can it reach the database? */
healthRoutes.get('/ready', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', database: 'up' });
  } catch {
    res.status(HttpStatus.SERVICE_UNAVAILABLE).json({ status: 'down', database: 'down', message: Messages.unavailable, code: 'unavailable' });
  }
});
