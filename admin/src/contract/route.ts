/* GENERATED from shared/contract — do not edit here. Run `node scripts/sync-contract.mjs`. */
/**
 * THE ROUTE LINE on every live-trip map (customer app, partner app, website, admin panel).
 *
 * Google's Routes API draws the road from the boutique to her door; the boutique's marker then rides
 * that road between GPS points instead of jumping. Pure functions, no React and no map, so every app
 * moves the marker the same way. (Same rules as the Trustlab apps' routeMotion.)
 *
 * Distances are metres on a flat local projection: over a city trip (a few km) the error against a
 * true great circle is centimetres.
 *
 * Billing: each `fetchDrivingRoute` is one Routes API call. Maps ask for one when the trip map opens,
 * again every ROUTE_REFRESH_MS (3 min) while it stays open, and sooner (not within REROUTE_MIN_MS)
 * when the boutique leaves the line. Never on a timer when no map is on screen.
 */

/** A point the way map libraries take it. */
export type Coord = { latitude: number; longitude: number };

/** Points plus the running distance to each, so lookups are cheap. */
export type RoutePath = { pts: Coord[]; cum: number[]; total: number };

/** A route from Google: the road, and Google's travel time for all of it. */
export type DrivingRoute = RoutePath & { seconds: number };

const M_PER_DEG = 111_320;
const rad = (d: number) => (d * Math.PI) / 180;

/** Offset from `a` to `b` in metres: x east, y north. */
const delta = (a: Coord, b: Coord) => ({
  x: (b.longitude - a.longitude) * M_PER_DEG * Math.cos(rad(a.latitude)),
  y: (b.latitude - a.latitude) * M_PER_DEG,
});

export const distanceM = (a: Coord, b: Coord): number => {
  const d = delta(a, b);
  return Math.hypot(d.x, d.y);
};

/** Compass bearing from `a` to `b`: 0 = north, clockwise. */
export const bearing = (a: Coord, b: Coord): number => {
  const d = delta(a, b);
  return ((Math.atan2(d.x, d.y) * 180) / Math.PI + 360) % 360;
};

const mix = (a: Coord, b: Coord, f: number): Coord => ({
  latitude: a.latitude + (b.latitude - a.latitude) * f,
  longitude: a.longitude + (b.longitude - a.longitude) * f,
});

/** Signed shortest turn from one bearing to another, -180..180. */
export const turn = (from: number, to: number): number => ((((to - from) % 360) + 540) % 360) - 180;

/* Array reads inside the bounds the loops already check (strict index checks in some apps). */
const pt = (pts: Coord[], i: number) => pts[i] as Coord;
const cumAt = (cum: number[], i: number) => cum[i] as number;

export const makePath = (points: Coord[]): RoutePath => {
  const pts = points.filter((p, i) => i === 0 || distanceM(pt(points, i - 1), p) > 0.01);
  const cum = [0];
  for (let i = 1; i < pts.length; i += 1) cum.push(cumAt(cum, i - 1) + distanceM(pt(pts, i - 1), pt(pts, i)));
  return { pts, cum, total: cum[cum.length - 1] ?? 0 };
};

/** The point `along` metres into the path, and the road's bearing there. */
export const pointAt = (path: RoutePath, along: number): { coord: Coord; bearing: number | null } => {
  const { pts, cum, total } = path;
  if (pts.length < 2) return { coord: pt(pts, 0), bearing: null };
  const d = Math.max(0, Math.min(total, along));
  let i = 1;
  while (i < pts.length - 1 && cumAt(cum, i) < d) i += 1;
  const a = pt(pts, i - 1);
  const b = pt(pts, i);
  const len = cumAt(cum, i) - cumAt(cum, i - 1);
  return { coord: mix(a, b, len ? (d - cumAt(cum, i - 1)) / len : 0), bearing: bearing(a, b) };
};

export type Snap = { offset: number; along: number; coord: Coord };

/** Nearest place on the path to `p`, searching only lo..hi metres of it. */
const nearest = (path: RoutePath, p: Coord, lo: number, hi: number): Snap | null => {
  const { pts, cum } = path;
  let best: Snap | null = null;
  for (let i = 1; i < pts.length; i += 1) {
    const c0 = cumAt(cum, i - 1);
    const c1 = cumAt(cum, i);
    if (c1 >= lo && c0 <= hi) {
      const a = pt(pts, i - 1);
      const s = delta(a, pt(pts, i));
      const q = delta(a, p);
      const len2 = s.x * s.x + s.y * s.y;
      const f = len2 ? Math.max(0, Math.min(1, (q.x * s.x + q.y * s.y) / len2)) : 0;
      const offset = Math.hypot(q.x - s.x * f, q.y - s.y * f);
      if (!best || offset < best.offset) best = { offset, along: c0 + (c1 - c0) * f, coord: mix(a, pt(pts, i), f) };
    }
  }
  return best;
};

/**
 * Snap a GPS point to the route. With `from` (how far along the boutique already is) the stretch just
 * ahead is tried first: a route that doubles back has two roads at nearly the same distance, and
 * without this the marker would leap to whichever happened to be a metre closer.
 */
export const snapTo = (path: RoutePath, p: Coord, from: number | null = null, withinM = 45): Snap | null => {
  if (from != null) {
    const near = nearest(path, p, from - 60, from + 800);
    if (near && near.offset <= withinM) return near;
  }
  return nearest(path, p, 0, path.total);
};

/** The piece of the path between two distances, bends included. */
export const slicePath = (path: RoutePath, from: number, to: number): Coord[] => {
  const mid = path.pts.filter((_, i) => cumAt(path.cum, i) > from && cumAt(path.cum, i) < to);
  return [pointAt(path, from).coord, ...mid, pointAt(path, to).coord];
};

/** Within this of the line, a GPS point is drawn ON the road (GPS between buildings is often 50–150 m out). */
export const SNAP_MAX_M = 250;

export type MovePlan = { hold: true } | { hold?: false; points: Coord[]; from: number | null; to: number; coord: Coord; fresh: boolean };

/**
 * Where to draw the boutique, given a new GPS point:
 *  • within SNAP_MAX_M of the road line → on the road at the nearest point, ridden there along it;
 *  • further → held where it last was on the road, until the re-route brings a line that passes it;
 *  • no road line at all → null (the map draws the raw point).
 * `fresh`: it has no place on this route yet — place it, don't glide.
 */
export const planMove = ({ route, ping, at, known = null, offRouteM = 45, backtrackM = 40 }: { route: RoutePath | null; ping: Coord; at: Coord | null; known?: number | null; offRouteM?: number; backtrackM?: number }): MovePlan | null => {
  if (!route || route.pts.length < 2) return null;
  const snap = snapTo(route, ping, known, offRouteM);
  if (!snap || snap.offset > SNAP_MAX_M) return { hold: true };
  let start = known;
  if (start == null && at) {
    const here = snapTo(route, at, null, offRouteM);
    start = here && here.offset <= 15 ? here.along : null;
  }
  if (start != null && snap.along > start - backtrackM) {
    const to = Math.max(start, snap.along);
    return { points: slicePath(route, start, to), from: start, to, coord: pointAt(route, to).coord, fresh: false };
  }
  return { points: [at ?? snap.coord, snap.coord], from: null, to: snap.along, coord: snap.coord, fresh: start == null };
};

/** Has the boutique left the line? Maps ask this to decide when to re-route. */
export const isOffRoute = (route: RoutePath, p: Coord, offRouteM = 45): boolean => (snapTo(route, p)?.offset ?? Infinity) > offRouteM;

/** Google's encoded polyline → points. */
/* eslint-disable no-bitwise -- the polyline format is bit-packed */
export function decodePolyline(encoded: string): Coord[] {
  const points: Coord[] = [];
  let index = 0;
  let lat = 0;
  let lng = 0;
  const next = () => {
    let b: number;
    let shift = 0;
    let result = 0;
    do {
      b = encoded.charCodeAt(index) - 63;
      index += 1;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    return result & 1 ? ~(result >> 1) : result >> 1;
  };
  while (index < encoded.length) {
    lat += next();
    lng += next();
    points.push({ latitude: lat / 1e5, longitude: lng / 1e5 });
  }
  return points;
}
/* eslint-enable no-bitwise */

const waypoint = (p: Coord) => ({ location: { latLng: { latitude: p.latitude, longitude: p.longitude } } });

/** The driving route and Google's travel time, or null on any failure (no key, no route, offline). */
export async function fetchDrivingRoute(origin: Coord, destination: Coord, apiKey: string): Promise<DrivingRoute | null> {
  if (!apiKey) return null;
  try {
    const res = await fetch('https://routes.googleapis.com/directions/v2:computeRoutes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': apiKey, 'X-Goog-FieldMask': 'routes.polyline.encodedPolyline,routes.duration' },
      // Two-wheeler: how a tailor gets around the city.
      body: JSON.stringify({ origin: waypoint(origin), destination: waypoint(destination), travelMode: 'TWO_WHEELER' }),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { routes?: Array<{ polyline?: { encodedPolyline?: string }; duration?: string }> };
    const found = json.routes?.[0];
    const encoded = found?.polyline?.encodedPolyline;
    const path = encoded ? makePath(decodePolyline(encoded)) : null;
    if (!path || path.pts.length < 2) return null;
    return { ...path, seconds: parseInt(found?.duration ?? '', 10) || 0 };
  } catch {
    return null;
  }
}

/** Minutes and distance left, read off the road still ahead ("0" = arriving now). */
export function describeRoute(route: DrivingRoute | null, leftM: number | null): { minutes: number | null; away: string } | null {
  if (!route || leftM == null) return null;
  if (leftM < 80) return { minutes: 0, away: '' };
  return {
    minutes: route.seconds && route.total ? Math.max(1, Math.round((route.seconds * leftM) / route.total / 60)) : null,
    away: leftM < 1000 ? `${Math.max(10, Math.round(leftM / 10) * 10)} m away` : `${(leftM / 1000).toFixed(1)} km away`,
  };
}

/** Should a map ask Google for a new route now? (Once at first, every 3 min, sooner off the line.) */
export function routeDue(route: RoutePath | null, here: Coord, fetchedAt: number, now: number, refreshMs: number, rerouteMs: number, offRouteM = 45): boolean {
  const due = !route || isOffRoute(route, here, offRouteM) ? rerouteMs : refreshMs;
  return now - fetchedAt >= due;
}
