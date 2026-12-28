import { canMarkReached, distanceLabel, isTripPoint, metresToDoor, TRIP_EVENTS, TRIP_MAX_MS, TRIP_SAVE_MS, tripKindFor, type TripKind, type TripPoint, type TripPointMessage } from '../../contract/index.js';
import { prisma } from '../../db/prisma.js';
import type { OrderTrip, Prisma } from '../../generated/prisma/client.js';
import { badRequest } from '../../lib/ApiError.js';
import { Messages } from '../../lib/messages.js';
import { signTripToken } from '../../lib/tokens.js';
import { hub } from '../../realtime/hub.js';
import { liveOrder } from '../../realtime/live.js';
import { afterResponse } from '../../services/afterResponse.js';
import { announceTrip } from '../../services/announce.js';
import { pinOf, tripView } from './trips.view.js';

/**
 * The boutique's live trips (contract/trips.ts). Every point is sent at once to whoever watches the
 * order (room `trip:<orderId>`); the newest one is saved at most every TRIP_SAVE_MS, so a 4-second
 * cadence doesn't write to the database each time. An open trip is held in memory once checked, so a
 * point costs no database read; anything that ends a trip clears it here.
 */

export type TripOrder = { id: string; status: string; handoverBy: 'self' | 'agent' | null; boutique: { partnerId: string }; customer: { name: string | null } };

type Open = { id: string; orderId: string; partnerId: string; kind: TripKind; startedAt: number };
/** Open trips by id (checked once). */
const open = new Map<string, Open>();
/** The newest point per trip, for a watcher who joins between saves. */
const newest = new Map<string, TripPoint>();
/** When each trip's point was last saved. */
const savedAt = new Map<string, number>();

export const tripRoom = (orderId: string) => `trip:${orderId}`;

/** The phone's GPS uncertainty in metres, when it sent a sane one. */
const accuracyOf = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.min(v, 100_000) : null);

const expired = (startedAt: number, now = Date.now()) => now - startedAt > TRIP_MAX_MS;

function forget(tripId: string) {
  open.delete(tripId);
  newest.delete(tripId);
  savedAt.delete(tripId);
}

/** Watchers load the order again (started, reached, ended), and her app / the panel refresh it. */
function tellChanged(orderId: string) {
  afterResponse(async () => {
    hub()?.to(tripRoom(orderId)).emit(TRIP_EVENTS.changed, { orderId });
  });
  liveOrder(orderId);
}

/** The trip going on now for this order, if any (a trip past 6 hours counts as ended). */
export async function openTripOf(orderId: string): Promise<OrderTrip | null> {
  const t = await prisma.orderTrip.findFirst({ where: { orderId, endedAt: null }, orderBy: { startedAt: 'desc' } });
  if (!t) return null;
  if (expired(t.startedAt.getTime())) {
    await endTrip(t.id, 'timeUp');
    return null;
  }
  return t;
}

/** The trip as watchers see it: the saved row with the newest point kept in memory. */
export function liveTripView(t: OrderTrip) {
  const view = tripView(t);
  const last = newest.get(t.id);
  return last && (!view.last || last.at > view.last.at) ? { ...view, last } : view;
}

/** Ends one trip (idempotent). */
export async function endTrip(tripId: string, reason: 'reached' | 'moved' | 'cancelled' | 'stopped' | 'timeUp', db: Prisma.TransactionClient = prisma) {
  const now = new Date();
  const last = newest.get(tripId);
  const row = await db.orderTrip.findUnique({ where: { id: tripId }, select: { orderId: true } });
  const done = await db.orderTrip.updateMany({
    where: { id: tripId, endedAt: null },
    data: { endedAt: now, endReason: reason, ...(reason === 'reached' ? { reachedAt: now } : {}), ...(last ? { lastLat: last.lat, lastLng: last.lng, lastAccuracy: last.accuracy, lastAt: new Date(last.at) } : {}) },
  });
  forget(tripId);
  if (done.count && row) tellChanged(row.orderId);
  return done.count > 0;
}

/**
 * The order moved on or was cancelled (called inside the change): its open trip ends with it, and the
 * partner app's background service hears `active: false` at its next point and stops.
 */
export async function endTripsOnMove(tx: Prisma.TransactionClient, orderId: string, next: string) {
  const trips = await tx.orderTrip.findMany({ where: { orderId, endedAt: null }, select: { id: true } });
  for (const t of trips) await endTrip(t.id, next === 'cancelled' || next === 'rejected' ? 'cancelled' : 'moved', tx);
}

/**
 * The boutique taps "Start trip". Starting the same trip again (the app reopened) gives back the same
 * one with a fresh token. One phone makes one trip at a time: its other open trip ends.
 */
export async function startTrip(order: TripOrder) {
  const kind = tripKindFor({ status: order.status, delivery: order.handoverBy ? { by: order.handoverBy } : null });
  if (!kind) throw badRequest(Messages.tripNotNow, 'trip_not_now');
  let trip = await openTripOf(order.id);
  if (trip && trip.kind !== kind) {
    await endTrip(trip.id, 'moved');
    trip = null;
  }
  const started = !trip;
  if (!trip) {
    const others = await prisma.orderTrip.findMany({ where: { endedAt: null, order: { boutique: { partnerId: order.boutique.partnerId } } }, select: { id: true } });
    for (const o of others) await endTrip(o.id, 'stopped');
    trip = await prisma.orderTrip.create({ data: { orderId: order.id, kind } });
    tellChanged(order.id);
    announceTrip(order.id, kind, 'started');
  }
  open.set(trip.id, { id: trip.id, orderId: order.id, partnerId: order.boutique.partnerId, kind, startedAt: trip.startedAt.getTime() });
  const left = Math.max(60, Math.round((trip.startedAt.getTime() + TRIP_MAX_MS - Date.now()) / 1000));
  return { trip: liveTripView(trip), token: signTripToken({ trip: trip.id, partner: order.boutique.partnerId }, left), started, kind };
}

/** An open trip of this partner, from memory or checked once against the database. */
async function checked(tripId: string, partnerId: string): Promise<Open | null> {
  const known = open.get(tripId);
  if (known) return known.partnerId === partnerId && !expired(known.startedAt) ? known : null;
  const t = await prisma.orderTrip.findFirst({ where: { id: tripId, endedAt: null, order: { boutique: { partnerId } } }, select: { id: true, orderId: true, kind: true, startedAt: true } });
  if (!t) return null;
  if (expired(t.startedAt.getTime())) {
    await endTrip(t.id, 'timeUp');
    return null;
  }
  const o: Open = { id: t.id, orderId: t.orderId, partnerId, kind: t.kind, startedAt: t.startedAt.getTime() };
  open.set(t.id, o);
  return o;
}

/** The open trip of this partner on this order (the iPhone sends points by order). */
export async function openTripIdFor(orderId: string, partnerId: string): Promise<string | null> {
  for (const t of open.values()) if (t.orderId === orderId && t.partnerId === partnerId) return t.id;
  const t = await prisma.orderTrip.findFirst({ where: { orderId, endedAt: null, order: { boutique: { partnerId } } }, select: { id: true } });
  return t?.id ?? null;
}

/**
 * One point of a trip (HTTPS from Android, the socket from iPhone). Returns whether the trip is still
 * going: false tells the phone to stop sharing (ended, moved on, cancelled, past 6 hours).
 */
export async function recordPoint(tripId: string, partnerId: string, raw: { lat?: unknown; lng?: unknown; accuracy?: unknown }): Promise<boolean> {
  const trip = await checked(tripId, partnerId);
  if (!trip) return false;
  const accuracy = accuracyOf(raw.accuracy);
  if (!isTripPoint(raw)) throw badRequest(Messages.tripNeedsLocation, 'bad_point');
  const now = Date.now();
  const point: TripPoint = { lat: raw.lat, lng: raw.lng, accuracy, at: new Date(now).toISOString() };
  newest.set(trip.id, point);
  const message: TripPointMessage = { orderId: trip.orderId, tripId: trip.id, ...point };
  hub()?.to(tripRoom(trip.orderId)).emit(TRIP_EVENTS.point, message);
  if (now - (savedAt.get(trip.id) ?? 0) >= TRIP_SAVE_MS) {
    savedAt.set(trip.id, now);
    await prisma.orderTrip.updateMany({ where: { id: trip.id, endedAt: null }, data: { lastLat: point.lat, lastLng: point.lng, lastAccuracy: accuracy, lastAt: new Date(now) } });
  }
  return true;
}

/** "Reached": within 200 m of her pin (the app shows the button only then; this is the same rule). */
export async function reachTrip(order: TripOrder & { visitLat: number | null; visitLng: number | null }, here: { lat?: unknown; lng?: unknown; accuracy?: unknown }) {
  const trip = await openTripOf(order.id);
  if (!trip) throw badRequest(Messages.tripNotGoing, 'trip_not_going');
  const door = pinOf(order);
  const accuracy = accuracyOf(here.accuracy);
  const at = isTripPoint(here) ? { lat: here.lat, lng: here.lng, accuracy } : null;
  if (door && !at) throw badRequest(Messages.tripNeedsLocation, 'needs_location');
  if (!canMarkReached(at, door)) throw badRequest(Messages.tripTooFar(distanceLabel(metresToDoor(at, door) ?? 0)), 'too_far');
  if (at) newest.set(trip.id, { ...at, at: new Date().toISOString() });
  await endTrip(trip.id, 'reached');
  announceTrip(order.id, trip.kind, 'reached');
  return trip.kind;
}

/** The boutique ends the trip without reaching (wrong order, turned back). */
export async function stopTrip(orderId: string) {
  const trip = await openTripOf(orderId);
  if (!trip) throw badRequest(Messages.tripNotGoing, 'trip_not_going');
  await endTrip(trip.id, 'stopped');
}

/** Tests: forget what is held in memory. */
export function forgetTrips() {
  open.clear();
  newest.clear();
  savedAt.clear();
}
