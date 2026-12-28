/**
 * The boutique's scooter riding the road on the website's live map, and the road still ahead (the
 * apps' RiderOnRoute, on Google's web map — keep in step).
 *
 * GPS arrives as a point every few seconds. Drawn as it arrives, the scooter teleports. Here each new
 * point becomes a destination: the scooter travels there along the road, over about as long as the next
 * point takes to arrive, so it is nearly always in motion. The line is trimmed behind it as it goes.
 * The animation runs only while a move is under way (requestAnimationFrame), never on a timer.
 */
import { makePath, OFF_ROUTE_M, planMove, pointAt, turn, type Coord, type DrivingRoute, type RoutePath } from '../../contract';
import { brand } from '../../theme/tokens';
import type { Maps } from './googleMaps';

const BACKTRACK_M = 40;
const JUMP_M = 1500;
const FRAME_MS = 33;
const LINE_MS = 250;
const TURN_MS = 180;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const latLng = (c: Coord) => ({ lat: c.latitude, lng: c.longitude });

type Shown = { coord: Coord; heading: number; along: number | null };
type Anim = { route: DrivingRoute | null; path: RoutePath; from: number | null; to: number | null; onRoute: boolean; start: number; end: number };

export type Rider = {
  /** A new point (or the same point with a new road). */
  update: (p: { lat: number; lng: number; pingKey: string; route: DrivingRoute | null; roadless: boolean }) => void;
  destroy: () => void;
};

export function createRider(maps: Maps, map: google.maps.Map, onProgress: (leftM: number) => void): Rider {
  const arrow = (heading: number): google.maps.Symbol => ({
    path: maps.SymbolPath.FORWARD_CLOSED_ARROW,
    scale: 6,
    rotation: heading,
    fillColor: brand.plum,
    fillOpacity: 1,
    strokeColor: '#FFFFFF',
    strokeWeight: 2,
  });
  const marker = new maps.Marker({ map: null, zIndex: 10, icon: arrow(0), title: 'The boutique' });
  const edge = new maps.Polyline({ map, path: [], strokeColor: brand.plum, strokeWeight: 8, strokeOpacity: 1, zIndex: 1 });
  const road = new maps.Polyline({ map, path: [], strokeColor: brand.magenta, strokeWeight: 5, strokeOpacity: 1, zIndex: 2 });

  let shown: Shown | null = null;
  let placed = false;
  let anim: Anim | null = null;
  let raf: number | null = null;
  let lastPing: { key: string | null; at: number } = { key: null, at: 0 };

  const draw = (s: Shown) => {
    marker.setPosition(latLng(s.coord));
    marker.setIcon(arrow(s.heading));
    if (!marker.getMap()) marker.setMap(map);
  };
  const drawLine = (pts: Coord[] | null) => {
    const path = pts && pts.length > 1 ? pts.map(latLng) : [];
    edge.setPath(path);
    road.setPath(path);
  };

  const update: Rider['update'] = ({ lat, lng, pingKey, route, roadless }) => {
    const now = Date.now();
    const ping = { latitude: lat, longitude: lng };
    const me: Shown = shown ?? { coord: ping, heading: 0, along: null };

    const isPing = lastPing.key !== pingKey;
    const first = !lastPing.at;
    let dur: number;
    if (isPing) {
      const gap = now - lastPing.at;
      dur = first ? 0 : gap > 20000 ? 2000 : clamp(gap * 1.1, 1000, 11000);
      lastPing = { key: pingKey, at: now };
    } else {
      dur = anim ? Math.max(800, anim.end - now) : 800;
    }

    const known = anim?.route === route ? me.along : null;
    const plan = planMove({ route, ping, at: placed ? me.coord : null, known, offRouteM: OFF_ROUTE_M, backtrackM: BACKTRACK_M });
    let points: Coord[];
    let from: number | null = null;
    let to: number | null = null;
    let onRoute = false;
    if (plan && !plan.hold) {
      onRoute = true;
      from = plan.from;
      to = plan.to;
      if (!placed) {
        points = [plan.coord];
        dur = 0;
      } else {
        points = plan.points;
        if (plan.fresh) dur = Math.min(dur, 900);
      }
      placed = true;
    } else if (plan?.hold) {
      points = [me.coord];
      from = me.along;
      to = me.along;
      onRoute = me.along != null;
    } else {
      points = [me.coord, ping];
      if (roadless) placed = true;
    }
    if (!placed) return;

    const path = makePath(points.length > 1 ? points : [points[0] as Coord, points[0] as Coord]);
    if (path.total > JUMP_M) dur = Math.min(dur, 1200);
    anim = { route, path, from, to, onRoute, start: now, end: now + dur };

    let lastFrame = 0;
    let lastLine = 0;
    const tick = () => {
      const a = anim;
      if (!a) return;
      const t = Date.now();
      const p = a.end > a.start ? clamp((t - a.start) / (a.end - a.start), 0, 1) : 1;
      const done = p >= 1;

      if (done || t - lastFrame >= FRAME_MS) {
        const here = pointAt(a.path, a.path.total * p);
        let want = a.path.total > 3 ? here.bearing : null;
        if (want == null && a.onRoute && a.to != null && a.route) want = pointAt(a.route, a.to + 1).bearing;
        const was = shown?.heading ?? 0;
        const diff = want == null ? 0 : turn(was, want);
        const ease = first ? 1 : clamp((t - (lastFrame || t - FRAME_MS)) / TURN_MS, 0, 1);
        const settled = Math.abs(diff) < 1;
        const heading = (was + (settled ? diff : diff * ease) + 360) % 360;

        let along: number | null = null;
        if (a.from != null && a.to != null) along = a.from + (a.to - a.from) * p;
        else if ((done || a.path.total < 1) && a.onRoute) along = a.to;

        shown = { coord: here.coord, heading, along };
        lastFrame = t;
        draw(shown);

        const finished = done && settled;
        if (a.route && (finished || t - lastLine >= LINE_MS)) {
          lastLine = t;
          const ridden = along ?? a.to ?? 0;
          const r = a.route;
          const ahead = r.pts.filter((_, i) => (r.cum[i] ?? 0) > ridden);
          drawLine(a.onRoute ? [here.coord, ...ahead] : ahead);
          onProgress(r.total - ridden);
        } else if (!a.route) {
          drawLine(null);
        }
        if (finished) {
          raf = null;
          return;
        }
      }
      raf = requestAnimationFrame(tick);
    };

    if (raf != null) cancelAnimationFrame(raf);
    tick();
  };

  return {
    update,
    destroy: () => {
      if (raf != null) cancelAnimationFrame(raf);
      anim = null;
      marker.setMap(null);
      edge.setMap(null);
      road.setMap(null);
    },
  };
}
