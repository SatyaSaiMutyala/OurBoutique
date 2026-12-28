import type { NextFunction, Request, Response } from 'express';
import { LIVE_EVENTS, type LiveChange, type LiveTag } from '../contract/index.js';
import { prisma } from '../db/prisma.js';
import { afterResponse } from '../services/afterResponse.js';
import type { Recipient } from '../services/notify.js';
import { hub, roomOf } from './hub.js';

/**
 * "This changed, ask again" to the apps that show it (see contract/live.ts). Sent only once the
 * change is saved: inside a request it waits for a successful answer, like the notifications.
 *
 * One action often saves twice (a status and its payment), so changes for the same room are held for
 * a moment and sent as one message: a phone reloads once, not twice.
 */

const SETTLE_MS = 150;
type Held = { tags: Set<LiveTag>; ids: Set<string>; everyone: boolean };
const held = new Map<string, Held>();

function send(room: string, tags: LiveTag[], id?: string, everyone = false) {
  if (!hub() || !tags.length) return;
  const waiting = held.get(room);
  if (waiting) {
    tags.forEach(t => waiting.tags.add(t));
    if (id) waiting.ids.add(id);
    return;
  }
  const fresh: Held = { tags: new Set(tags), ids: new Set(id ? [id] : []), everyone };
  held.set(room, fresh);
  setTimeout(() => {
    held.delete(room);
    // Two different orders in one message: no id, the app reloads its list.
    const one = fresh.ids.size === 1 ? [...fresh.ids][0] : undefined;
    const message: LiveChange = { tags: [...fresh.tags], ...(one ? { id: one } : {}), ...(fresh.everyone ? { everyone: true } : {}) };
    hub()?.to(room).emit(LIVE_EVENTS.changed, message);
  }, SETTLE_MS).unref();
}

/** To these accounts' apps (already after the response: notify() calls this). */
export function liveNow(to: Recipient | Recipient[], tags: LiveTag[], id?: string) {
  for (const r of Array.isArray(to) ? to : [to]) send(roomOf(r.type, r.id), tags, id);
}

/** To whole rooms ('customers', 'partners') at once, already after the response. */
export function liveRooms(rooms: string[], tags: LiveTag[]) {
  for (const room of rooms) send(room, tags, undefined, true);
}

/** To every admin panel. */
export function liveAdmins(tags: LiveTag[], id?: string) {
  afterResponse(async () => send('admins', tags, id));
}

/** To every customer app and every partner app (an admin's save that all of them show). */
export function liveEveryone(tags: LiveTag[]) {
  afterResponse(async () => liveRooms(['customers', 'partners'], tags));
}

/** A tailoring order changed: its customer, its boutique and the admins. */
export function liveOrder(orderId: string) {
  afterResponse(async () => {
    if (!hub()) return;
    const o = await prisma.order.findUnique({ where: { id: orderId }, select: { customerId: true, boutique: { select: { partnerId: true } } } });
    if (!o) return;
    liveNow([{ type: 'customer', id: o.customerId }, { type: 'partner', id: o.boutique.partnerId }], ['orders'], orderId);
    send('admins', ['orders'], orderId);
  });
}

/** A dress order changed: its customer, every boutique in it and the admins. */
export function liveDressOrder(orderId: string) {
  afterResponse(async () => {
    if (!hub()) return;
    const o = await prisma.dressOrder.findUnique({
      where: { id: orderId },
      select: { customerId: true, lines: { select: { boutique: { select: { partnerId: true } } } } },
    });
    if (!o) return;
    const partners = [...new Set(o.lines.map(l => l.boutique.partnerId))];
    liveNow([{ type: 'customer', id: o.customerId }, ...partners.map(id => ({ type: 'partner' as const, id }))], ['dressOrders'], orderId);
    send('admins', ['dressOrders'], orderId);
  });
}

/**
 * On the admin routes whose saves every app shows (settings, services, offers, content): after a
 * successful change, every open app loads GET /api/config again, each at its own moment.
 */
export function liveConfigOnSave(req: Request, res: Response, next: NextFunction) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.on('finish', () => {
      if (res.statusCode < 400) liveRooms(['customers', 'partners'], ['config']);
    });
  }
  next();
}
