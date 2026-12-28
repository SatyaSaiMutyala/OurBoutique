/* GENERATED from shared/contract — do not edit here. Run `node scripts/sync-contract.mjs`. */
/**
 * LIVE TRIPS — the boutique on its way to the customer, shown on her map.
 *
 * The boutique that took the booking makes every trip itself (our delivery partners are off): to her
 * home for the visit (fabric + measurements), and back with the finished order. It taps "Start trip";
 * the partner app then sends its location every few seconds, even with the phone locked, until it taps
 * "Reached" within 200 m of her pin. A trip also ends by itself when the order moves on or is cancelled,
 * and after 6 hours at most. Nothing timed runs at any other time (approved by the user for exactly
 * this: location during a trip only).
 *
 * How a point travels: the partner app → the server (WebSocket on iPhone; plain HTTPS from the Android
 * background service, with a trip token) → `trip:point` to everyone watching that order (her app and
 * site, the admin panel). The newest point is also saved every few seconds, so opening the map in the
 * middle of a trip shows the boutique at once.
 */

export type TripKind = 'visit' | 'delivery';

/** One location of the boutique. `at` is the server's time (a phone's clock can be wrong). */
export type TripPoint = { lat: number; lng: number; accuracy: number | null; at: string };

export type TripView = {
  id: string;
  kind: TripKind;
  startedAt: string;
  /** Within 200 m of her pin (the boutique tapped "Reached"). */
  reachedAt: string | null;
  /** Null while it is going on. */
  endedAt: string | null;
  /** The newest point (null until the first one arrives). */
  last: TripPoint | null;
};

/** Where the visit is: her address's pin when it was booked (null: no pin, the map shows no door). */
export type MapPin = { lat: number; lng: number };

/* ─── The limits (the server and every app use the same numbers) ─── */

/** The partner app sends its location this often while moving. */
export const TRIP_SEND_MS = 4_000;
/** Standing still (a signal, a lift): the last point is repeated this often, so she doesn't see "offline". */
export const TRIP_HEARTBEAT_MS = 12_000;
/** No point for this long: her map says "last seen … ago" instead of an arrival time. */
export const TRIP_STALE_MS = 35_000;
/** The server saves the newest point at most this often (every point is still sent live). */
export const TRIP_SAVE_MS = 10_000;
/** A trip nobody ended stops by itself after this long, so nobody is followed home. */
export const TRIP_MAX_MS = 6 * 60 * 60 * 1000;
/** "Reached" works within this distance of her pin… */
export const ARRIVE_RADIUS_M = 200;
/** …allowing for this much of the phone's own GPS uncertainty. */
export const ARRIVE_ACCURACY_CREDIT_M = 50;
/** Her map asks Google for a fresh route this often (and sooner when the boutique leaves the route). */
export const ROUTE_REFRESH_MS = 3 * 60 * 1000;
/** …but not more often than this after the boutique leaves the route. */
export const REROUTE_MIN_MS = 8_000;
/** Further than this from the drawn route: the boutique took another road. */
export const OFF_ROUTE_M = 45;

/* ─── Socket events (see contract/live.ts for the connection) ─── */

export const TRIP_EVENTS = {
  /** Customer / admin → server: show me this order's trip. Ack: `TripWatchAck`. */
  watch: 'trip:watch',
  /** Customer / admin → server: stop. */
  unwatch: 'trip:unwatch',
  /** Server → watchers: a new point. `TripPointMessage`. */
  point: 'trip:point',
  /** Server → watchers: started, reached or ended (load the order again). `{ orderId }` */
  changed: 'trip:changed',
  /** Partner (iPhone) → server: one point of its open trip. `{ orderId, lat, lng, accuracy }`, ack `{ ok, active }`. */
  send: 'trip:send',
} as const;

export type TripWatchAck = { ok: true; trip: TripView | null; pin: MapPin | null } | { ok: false; message: string };
export type TripPointMessage = { orderId: string; tripId: string } & TripPoint;

/* ─── Rules ─── */

/**
 * The trip the boutique can start now, or null. The visit: once it accepted the booking, until the
 * measurements are in. The delivery: once it handed the order over to deliver it itself.
 */
export function tripKindFor(order: { status: string; delivery?: { by: 'self' | 'agent' } | null }): TripKind | null {
  if (order.status === 'accepted') return 'visit';
  if (order.status === 'outForDelivery' && order.delivery?.by === 'self') return 'delivery';
  return null;
}

/** A usable location (on Earth, numbers). */
export function isTripPoint(p: { lat?: unknown; lng?: unknown }): p is { lat: number; lng: number } {
  return typeof p.lat === 'number' && typeof p.lng === 'number' && Number.isFinite(p.lat) && Number.isFinite(p.lng) && Math.abs(p.lat) <= 90 && Math.abs(p.lng) <= 180;
}

/** Metres between two points (haversine). */
export function metresBetween(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6_371_000;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

/**
 * How far the boutique still is from her door, allowing for the phone's GPS uncertainty (up to 50 m).
 * Null when either point is missing (an address without a pin): then "Reached" is never held back.
 */
export function metresToDoor(here: { lat: number; lng: number; accuracy?: number | null } | null, door: MapPin | null): number | null {
  if (!here || !door) return null;
  const credit = Math.min(Math.max(here.accuracy ?? 0, 0), ARRIVE_ACCURACY_CREDIT_M);
  return Math.max(0, metresBetween(here, door) - credit);
}

/** Close enough to tap "Reached" (or no pin to measure against). */
export function canMarkReached(here: { lat: number; lng: number; accuracy?: number | null } | null, door: MapPin | null): boolean {
  if (!door) return true;
  const left = metresToDoor(here, door);
  return left != null && left <= ARRIVE_RADIUS_M;
}

/** "450 m" / "2.3 km" */
export function distanceLabel(metres: number): string {
  if (metres < 1000) return `${Math.max(10, Math.round(metres / 10) * 10)} m`;
  return `${(metres / 1000).toFixed(1)} km`;
}

/** "Sharing your location with Priya" / the trip's name in every app. */
export const TRIP_LABEL: Record<TripKind, { start: string; going: string; customer: string }> = {
  visit: { start: 'Start trip to the customer', going: 'On the way for the visit', customer: 'Your tailor is on the way' },
  delivery: { start: 'Start delivery trip', going: 'On the way with the order', customer: 'Your order is on the way' },
};

/**
 * The live map's banner for her (and the admin), the same in every app: where they are, then when
 * they arrive. `minutes` is read off the road ahead (null without one).
 */
export function liveTripWords(
  kind: TripKind,
  boutique: string,
  w: { hasPoint: boolean; stale: boolean; agoMin: number | null },
  minutes: number | null,
): { title: string; line: string } {
  if (!w.hasPoint) return { title: `${boutique} is starting the trip`, line: 'Their location shows here in a moment' };
  if (w.stale) {
    const ago = w.agoMin == null || w.agoMin < 1 ? 'under a minute ago' : `${w.agoMin} ${w.agoMin === 1 ? 'min' : 'mins'} ago`;
    return { title: `Last seen ${ago}`, line: 'Their phone may be out of signal · the map updates when it’s back' };
  }
  const going = kind === 'visit' ? `${boutique} is on the way to you` : TRIP_LABEL.delivery.customer;
  if (minutes === 0) return { title: 'Almost at your door', line: going };
  if (minutes != null) return { title: `Arriving in ${minutes} ${minutes === 1 ? 'min' : 'mins'}`, line: going };
  return { title: 'On the way', line: going };
}
