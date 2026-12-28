import { env } from '../../config/env.js';
import { prisma } from '../../db/prisma.js';
import type { ActorType, AdminRole } from '../../generated/prisma/enums.js';
import { forbidden, unauthorized } from '../../lib/ApiError.js';
import { randomToken, sha256 } from '../../lib/crypto.js';
import { Messages } from '../../lib/messages.js';
import { signAccessToken } from '../../lib/tokens.js';

const DAY_MS = 86_400_000;
const refreshExpiry = () => new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * DAY_MS);

export type Tokens = { accessToken: string; expiresIn: number; refreshToken: string; refreshExpiresAt: string };

function tokensFor(actor: { type: ActorType; id: string; role?: AdminRole }, refreshToken: string, refreshExpiresAt: Date): Tokens {
  const access = signAccessToken({ sub: actor.id, typ: actor.type, ...(actor.role ? { role: actor.role } : {}) });
  return { accessToken: access.token, expiresIn: access.expiresIn, refreshToken, refreshExpiresAt: refreshExpiresAt.toISOString() };
}

/** New login on a device: stores the refresh token (hashed) and returns both tokens. */
export async function startSession(actor: { type: ActorType; id: string; role?: AdminRole }, userAgent?: string): Promise<Tokens> {
  const refreshToken = randomToken();
  const expiresAt = refreshExpiry();
  await prisma.session.create({
    data: { tokenHash: sha256(refreshToken), actorType: actor.type, actorId: actor.id, userAgent: userAgent?.slice(0, 255) ?? null, expiresAt },
  });
  return tokensFor(actor, refreshToken, expiresAt);
}

/** Checks the account can still sign in; returns the admin role when it's an admin. */
async function stillAllowed(type: ActorType, id: string): Promise<{ role?: AdminRole } | null> {
  if (type === 'admin') {
    const a = await prisma.adminUser.findUnique({ where: { id }, select: { active: true, role: true } });
    if (!a) return null;
    if (!a.active) throw forbidden(Messages.adminInactive, 'admin_inactive');
    return { role: a.role };
  }
  if (type === 'customer') {
    const c = await prisma.customer.findUnique({ where: { id }, select: { status: true } });
    if (!c) return null;
    if (c.status === 'blocked') throw forbidden(Messages.customerBlocked, 'account_blocked');
    return {};
  }
  const p = await prisma.partnerAccount.findUnique({ where: { id }, select: { status: true } });
  if (!p) return null;
  if (p.status === 'blocked') throw forbidden(Messages.partnerBlocked, 'account_blocked');
  if (p.status === 'rejected') throw forbidden(Messages.partnerRejected, 'account_rejected');
  return {};
}

/**
 * Swaps a refresh token for new tokens. The refresh token is rotated (the old one stops working)
 * and its 30-day window slides forward, so an app that's used regularly stays signed in.
 */
export async function refreshSession(refreshToken: string): Promise<Tokens> {
  const session = await prisma.session.findUnique({ where: { tokenHash: sha256(refreshToken) } });
  if (!session || session.revokedAt || session.expiresAt < new Date()) throw unauthorized(Messages.sessionEnded, 'session_expired');

  let allowed: { role?: AdminRole } | null;
  try {
    allowed = await stillAllowed(session.actorType, session.actorId);
  } catch (err) {
    await prisma.session.update({ where: { id: session.id }, data: { revokedAt: new Date() } });
    throw err;
  }
  if (!allowed) throw unauthorized(Messages.sessionEnded, 'session_expired');

  const next = randomToken();
  const expiresAt = refreshExpiry();
  // Only one refresh wins if a client sends the same token twice at once.
  const { count } = await prisma.session.updateMany({
    where: { id: session.id, tokenHash: session.tokenHash, revokedAt: null },
    data: { tokenHash: sha256(next), expiresAt, lastUsedAt: new Date() },
  });
  if (count !== 1) throw unauthorized(Messages.sessionEnded, 'session_expired');
  return tokensFor({ type: session.actorType, id: session.actorId, ...allowed }, next, expiresAt);
}

/** Ends one device's session. */
export async function endSession(refreshToken: string, actor?: { type: ActorType; id: string }) {
  // Returns whose login it was (null when it was already ended or isn't theirs).
  const found = await prisma.session.findFirst({
    where: { tokenHash: sha256(refreshToken), revokedAt: null, ...(actor ? { actorType: actor.type, actorId: actor.id } : {}) },
    select: { actorType: true, actorId: true },
  });
  if (!found) return null;
  await prisma.session.updateMany({
    where: { tokenHash: sha256(refreshToken), revokedAt: null, ...(actor ? { actorType: actor.type, actorId: actor.id } : {}) },
    data: { revokedAt: new Date() },
  });
  return { type: found.actorType, id: found.actorId };
}

/** Signs an account out everywhere (used when it's blocked or switched off). */
export async function endAllSessions(actor: { type: ActorType; id: string }) {
  await prisma.session.updateMany({ where: { actorType: actor.type, actorId: actor.id, revokedAt: null }, data: { revokedAt: new Date() } });
  await prisma.device.deleteMany({ where: { actorType: actor.type, actorId: actor.id } });
}
