import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env.js';
import type { ActorType, AdminRole } from '../generated/prisma/enums.js';

const ISSUER = 'ourboutique';
const AUDIENCE = 'ourboutique-api';

export type AccessClaims = { sub: string; typ: ActorType; role?: AdminRole };

/** Short-lived access token (default 15 minutes). The refresh token (sessions table) renews it. */
export function signAccessToken(claims: AccessClaims): { token: string; expiresIn: number } {
  const token = jwt.sign({ typ: claims.typ, ...(claims.role ? { role: claims.role } : {}) }, env.JWT_ACCESS_SECRET, {
    subject: claims.sub,
    issuer: ISSUER,
    audience: AUDIENCE,
    expiresIn: env.JWT_ACCESS_TTL as SignOptions['expiresIn'],
    algorithm: 'HS256',
  });
  const decoded = jwt.decode(token) as { exp: number; iat: number };
  return { token, expiresIn: decoded.exp - decoded.iat };
}

/** Null when the token is missing, expired, tampered with or not ours. */
export function verifyAccessToken(token: string): AccessClaims | null {
  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET, { issuer: ISSUER, audience: AUDIENCE, algorithms: ['HS256'] });
    if (typeof payload === 'string' || !payload.sub) return null;
    const typ = payload.typ as ActorType | undefined;
    if (typ !== 'customer' && typ !== 'partner' && typ !== 'admin') return null;
    return { sub: payload.sub, typ, ...(payload.role ? { role: payload.role as AdminRole } : {}) };
  } catch {
    return null;
  }
}

/* ─── Trip tokens ─────────────────────────────────────────────── */

const TRIP_AUDIENCE = 'ourboutique-trip';

export type TripClaims = { trip: string; partner: string };

/**
 * For one live trip only: the partner app's background location service (Android) sends its points
 * with it, for as long as the trip may last. It opens nothing else — not the boutique's account, not
 * another trip — and a trip that has ended refuses it even before it expires.
 */
export function signTripToken(claims: TripClaims, ttlSeconds: number): string {
  return jwt.sign({ trip: claims.trip }, env.JWT_ACCESS_SECRET, { subject: claims.partner, issuer: ISSUER, audience: TRIP_AUDIENCE, expiresIn: ttlSeconds, algorithm: 'HS256' });
}

export function verifyTripToken(token: string): TripClaims | null {
  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET, { issuer: ISSUER, audience: TRIP_AUDIENCE, algorithms: ['HS256'] });
    if (typeof payload === 'string' || !payload.sub || typeof payload.trip !== 'string') return null;
    return { trip: payload.trip, partner: payload.sub };
  } catch {
    return null;
  }
}
