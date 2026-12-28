import { Router, type Request } from 'express';
import { unauthorized } from '../../lib/ApiError.js';
import { Messages } from '../../lib/messages.js';
import { ok } from '../../lib/respond.js';
import { parse } from '../../lib/validate.js';
import { verifyTripToken } from '../../lib/tokens.js';
import { tripPointLimiter } from '../../middlewares/rateLimit.js';
import { recordPoint } from './trips.service.js';
import { tripPointBody } from './trips.schemas.js';

/**
 * POST /api/trips/location  (Authorization: Bearer <trip token>)  { lat, lng, accuracy }
 *
 * One point from the partner app's background location service (Android), every few seconds while the
 * boutique is on its way. Plain HTTPS and not the socket, because the service keeps running with the
 * app closed, where nothing holds a socket. The trip token opens this one trip and nothing else.
 *
 * `active: false` is how the phone learns the trip is over (reached, the order moved on, cancelled,
 * 6 hours): the service then stops itself, so nobody is followed after it even if the app is never
 * opened again. Checked on every point for that reason.
 */
export const tripRoutes = Router();

function tripOf(req: Request) {
  const header = req.get('authorization');
  const claims = header?.startsWith('Bearer ') ? verifyTripToken(header.slice(7).trim()) : null;
  if (!claims) throw unauthorized(Messages.tripNotGoing, 'trip_ended');
  return claims;
}

tripRoutes.post('/location', tripPointLimiter, async (req, res) => {
  const claims = tripOf(req);
  const point = parse(tripPointBody, req.body);
  ok(res, { active: await recordPoint(claims.trip, claims.partner, point) });
});
