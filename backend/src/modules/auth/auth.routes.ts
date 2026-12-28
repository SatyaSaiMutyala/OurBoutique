import { Router } from 'express';
import { prisma } from '../../db/prisma.js';
import { actor, authenticate } from '../../middlewares/auth.js';
import { authLimiter } from '../../middlewares/rateLimit.js';
import { Messages } from '../../lib/messages.js';
import { done, ok } from '../../lib/respond.js';
import { parse } from '../../lib/validate.js';
import { verifyAccessToken } from '../../lib/tokens.js';
import { accountView } from './accounts.js';
import { adminLoginBody, logoutBody, refreshBody, requestOtpBody, verifyOtpBody } from './auth.schemas.js';
import { adminLogin, requestOtp, verifyOtp } from './auth.service.js';
import { endSession, refreshSession } from './sessions.js';

export const authRoutes = Router();

/** Customer app / partner app: send a login code. */
authRoutes.post('/otp/request', authLimiter, async (req, res) => {
  const { phone, app } = parse(requestOtpBody, req.body);
  const result = await requestOtp(phone, app);
  ok(res, result.data, result.message);
});

/** Customer app / partner app: check the code → tokens + account. */
authRoutes.post('/otp/verify', authLimiter, async (req, res) => {
  const { phone, app, code } = parse(verifyOtpBody, req.body);
  ok(res, await verifyOtp(phone, app, code, req.get('user-agent')));
});

/** Admin panel: email + password → tokens + account. */
authRoutes.post('/admin/login', authLimiter, async (req, res) => {
  const { email, password } = parse(adminLoginBody, req.body);
  ok(res, await adminLogin(email, password, req.get('user-agent')));
});

/** All apps: new access token (the refresh token rotates). */
authRoutes.post('/refresh', authLimiter, async (req, res) => {
  const { refreshToken } = parse(refreshBody, req.body);
  ok(res, await refreshSession(refreshToken));
});

/** All apps: sign this device out. Works even with an expired access token. */
authRoutes.post('/logout', async (req, res) => {
  const { refreshToken, deviceToken } = parse(logoutBody, req.body);
  const header = req.get('authorization');
  const claims = header?.startsWith('Bearer ') ? verifyAccessToken(header.slice(7)) : null;
  // The phone's push token goes too — for the account the access token or the refresh token names.
  let who = claims ? { type: claims.typ, id: claims.sub } : undefined;
  if (refreshToken) who = (await endSession(refreshToken, who)) ?? who;
  if (deviceToken && who) await prisma.device.deleteMany({ where: { token: deviceToken, actorType: who.type, actorId: who.id } });
  done(res, Messages.loggedOut);
});

/** All apps: the signed-in account. */
authRoutes.get('/me', authenticate(), async (req, res) => {
  const me = actor(req);
  ok(res, await accountView(me.type, me.id));
});
