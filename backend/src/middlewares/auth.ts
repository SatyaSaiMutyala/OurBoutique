import type { NextFunction, Request, Response } from 'express';
import { prisma } from '../db/prisma.js';
import type { ActorType, AdminRole } from '../generated/prisma/enums.js';
import { forbidden, unauthorized } from '../lib/ApiError.js';
import { Messages } from '../lib/messages.js';
import { accessOf, canAccess, type AccessLevel, type AdminAccess, type AdminModule } from '../lib/permissions.js';
import { verifyAccessToken } from '../lib/tokens.js';

export type AuthContext = {
  type: ActorType;
  id: string;
  /** Admins only. Re-read from the database on every request, so a role change or switch-off applies at once. */
  role?: AdminRole;
  /** Admins only: what they may see and change, per module (also re-read on every request). */
  access?: AdminAccess;
  name: string;
};

function bearer(req: Request) {
  const header = req.get('authorization');
  return header?.startsWith('Bearer ') ? header.slice(7).trim() : undefined;
}

/**
 * Loads the signed-in account. The account is checked on every request (one indexed lookup),
 * so blocking a customer or partner, or turning an admin off, takes effect immediately.
 */
export async function loadAccount(type: ActorType, id: string): Promise<AuthContext | null> {
  if (type === 'admin') {
    const a = await prisma.adminUser.findUnique({ where: { id }, select: { name: true, role: true, access: true, active: true } });
    if (!a) return null;
    if (!a.active) throw forbidden(Messages.adminInactive, 'admin_inactive');
    return { type, id, role: a.role, access: accessOf(a.role, a.access), name: a.name };
  }
  if (type === 'customer') {
    const c = await prisma.customer.findUnique({ where: { id }, select: { name: true, status: true } });
    if (!c) return null;
    if (c.status === 'blocked') throw forbidden(Messages.customerBlocked, 'account_blocked');
    return { type, id, name: c.name ?? 'Customer' };
  }
  const p = await prisma.partnerAccount.findUnique({ where: { id }, select: { name: true, status: true } });
  if (!p) return null;
  if (p.status === 'blocked') throw forbidden(Messages.partnerBlocked, 'account_blocked');
  if (p.status === 'rejected') throw forbidden(Messages.partnerRejected, 'account_rejected');
  return { type, id, name: p.name ?? 'Boutique' };
}

/** Requires a valid access token. Optionally only for some kinds of account. */
export function authenticate(...allowed: ActorType[]) {
  return async (req: Request, _res: Response, next: NextFunction) => {
    const token = bearer(req);
    if (!token) throw unauthorized();
    const claims = verifyAccessToken(token);
    if (!claims) throw unauthorized(Messages.sessionEnded, 'session_expired');
    if (allowed.length && !allowed.includes(claims.typ)) throw forbidden(Messages.wrongApp, 'wrong_app');
    const auth = await loadAccount(claims.typ, claims.sub);
    if (!auth) throw unauthorized(Messages.sessionEnded, 'session_expired');
    req.auth = auth;
    next();
  };
}

/** Admin with at least this access to a module (use after `authenticate('admin')`). */
export function requireAccess(module: AdminModule, level: Exclude<AccessLevel, 'none'> = 'view') {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (req.auth?.type !== 'admin' || !canAccess(req.auth.access, module, level)) throw forbidden(Messages.noAccess, 'no_access');
    next();
  };
}

/** Admin with any one of these (a list shared by two pages). */
export function requireAnyAccess(...pairs: [AdminModule, Exclude<AccessLevel, 'none'>][]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (req.auth?.type !== 'admin' || !pairs.some(([m, l]) => canAccess(req.auth?.access, m, l))) throw forbidden(Messages.noAccess, 'no_access');
    next();
  };
}

/** The admin may `level` the module (for checks inside a handler). */
export const adminCan = (req: Request, module: AdminModule, level: Exclude<AccessLevel, 'none'> = 'view') =>
  req.auth?.type === 'admin' && canAccess(req.auth.access, module, level);

/** Partner routes that need an approved boutique (pending accounts can only see their status). */
export function requireActivePartner() {
  return async (req: Request, _res: Response, next: NextFunction) => {
    if (req.auth?.type !== 'partner') throw forbidden(Messages.wrongApp, 'wrong_app');
    const p = await prisma.partnerAccount.findUnique({ where: { id: req.auth.id }, select: { status: true } });
    if (p?.status !== 'active') throw forbidden(Messages.partnerPending, 'partner_pending');
    next();
  };
}

/** The signed-in account (throws if the route forgot `authenticate`). */
export function actor(req: Request): AuthContext {
  if (!req.auth) throw unauthorized();
  return req.auth;
}
