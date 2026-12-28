/**
 * The boutique's scooter riding the route, and the road still ahead (same as the partner app's trip map — keep in step).
 *
 * GPS arrives as a point every few seconds. Drawn as it arrives, the scooter teleports. Here each new
 * point becomes a destination: the scooter travels there along the road, over about as long as the next
 * point takes to arrive, so it is nearly always in motion. The line is trimmed behind it as it goes.
 * The animation runs only while a move is under way (requestAnimationFrame), never on a timer.
 *
 * Lives inside <MapView> and keeps its own per-frame state, so the map and the screen around it do not
 * re-render while it moves.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Marker, Polyline } from 'react-native-maps';
import { makePath, OFF_ROUTE_M, planMove, pointAt, turn, type Coord, type DrivingRoute, type RoutePath } from '../../contract';
import { colors } from '../../theme';
import { ScooterTop } from './ScooterTop';

/** GPS wanders at a light: a step back smaller than this is noise, and the scooter holds still. */
const BACKTRACK_M = 40;
/** Too far to have been ridden between two points: the app was away. */
const JUMP_M = 1500;
const FRAME_MS = 33;
const LINE_MS = 250;
const TURN_MS = 180;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const isIOS = Platform.OS === 'ios';

type Shown = { coord: Coord; heading: number; along: number | null };
type Anim = { route: DrivingRoute | null; path: RoutePath; from: number | null; to: number | null; onRoute: boolean; start: number; end: number };

type Props = {
  lat: number;
  lng: number;
  /** Changes with every new GPS point (even one at the same place). */
  pingKey: string;
  route: DrivingRoute | null;
  /** Google could not route: draw the raw point. */
  roadless?: boolean;
  /** Metres of road still ahead, a few times a second. */
  onProgress?: (leftM: number) => void;
};

export function RiderOnRoute({ lat, lng, pingKey, route, roadless = false, onProgress }: Props) {
  const shown = useRef<Shown>({ coord: { latitude: lat, longitude: lng }, heading: 0, along: null });
  // Until it is on a road it is not drawn, so the first thing anyone sees is the scooter on the street.
  const placed = useRef(false);
  const anim = useRef<Anim | null>(null);
  const raf = useRef<number | null>(null);
  const lastPing = useRef<{ key: string | null; at: number }>({ key: null, at: 0 });
  const progressRef = useRef(onProgress);
  progressRef.current = onProgress;

  const [frame, setFrame] = useState<Shown>(shown.current);
  const [line, setLine] = useState<Coord[] | null>(null);

  // Android photographs a marker's view; leaving that on costs a new bitmap every frame.
  const [tracks, setTracks] = useState(true);
  useEffect(() => {
    const id = setTimeout(() => setTracks(false), 1500);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    const now = Date.now();
    const me = shown.current;
    const ping = { latitude: lat, longitude: lng };

    // How long to take: slightly longer than the gap, so it is still rolling when the next point lands.
    const isPing = lastPing.current.key !== pingKey;
    const first = !lastPing.current.at;
    let dur: number;
    if (isPing) {
      const gap = now - lastPing.current.at;
      dur = first ? 0 : gap > 20000 ? 2000 : clamp(gap * 1.1, 1000, 11000);
      lastPing.current = { key: pingKey, at: now };
    } else {
      // Only the route changed: finish the move already under way.
      dur = anim.current ? Math.max(800, anim.current.end - now) : 800;
    }

    // Where it goes: on the road, always (see planMove).
    const known = anim.current?.route === route ? me.along : null;
    const plan = planMove({ route, ping, at: placed.current ? me.coord : null, known, offRouteM: OFF_ROUTE_M, backtrackM: BACKTRACK_M });
    let points: Coord[];
    let from: number | null = null;
    let to: number | null = null;
    let onRoute = false;
    if (plan && !plan.hold) {
      onRoute = true;
      from = plan.from;
      to = plan.to;
      if (!placed.current) {
        points = [plan.coord];
        dur = 0;
      } else {
        points = plan.points;
        if (plan.fresh) dur = Math.min(dur, 900);
      }
      placed.current = true;
    } else if (plan?.hold) {
      points = [me.coord];
      from = me.along;
      to = me.along;
      onRoute = me.along != null;
    } else {
      points = [me.coord, ping];
      if (roadless) placed.current = true;
    }

    const path = makePath(points.length > 1 ? points : [points[0] as Coord, points[0] as Coord]);
    if (path.total > JUMP_M) dur = Math.min(dur, 1200);
    anim.current = { route, path, from, to, onRoute, start: now, end: now + dur };

    let lastFrame = 0;
    let lastLine = 0;
    const tick = () => {
      const a = anim.current;
      if (!a) return;
      const t = Date.now();
      const p = a.end > a.start ? clamp((t - a.start) / (a.end - a.start), 0, 1) : 1;
      const done = p >= 1;

      if (done || t - lastFrame >= FRAME_MS) {
        const here = pointAt(a.path, a.path.total * p);
        // Face the road. Standing still says nothing about direction: then the route's own bearing.
        let want = a.path.total > 3 ? here.bearing : null;
        if (want == null && a.onRoute && a.to != null && a.route) want = pointAt(a.route, a.to + 1).bearing;
        const diff = want == null ? 0 : turn(shown.current.heading, want);
        const ease = first ? 1 : clamp((t - (lastFrame || t - FRAME_MS)) / TURN_MS, 0, 1);
        const settled = Math.abs(diff) < 1;
        const heading = (shown.current.heading + (settled ? diff : diff * ease) + 360) % 360;

        let along: number | null = null;
        if (a.from != null && a.to != null) along = a.from + (a.to - a.from) * p;
        else if ((done || a.path.total < 1) && a.onRoute) along = a.to;

        shown.current = { coord: here.coord, heading, along };
        lastFrame = t;
        setFrame(shown.current);

        // The road ahead, redrawn a few times a second.
        const finished = done && settled;
        if (a.route && (finished || t - lastLine >= LINE_MS)) {
          lastLine = t;
          const ridden = along ?? a.to ?? 0;
          const r = a.route;
          const ahead = r.pts.filter((_, i) => (r.cum[i] ?? 0) > ridden);
          const next = a.onRoute ? [here.coord, ...ahead] : ahead;
          setLine(next.length > 1 ? next : null);
          progressRef.current?.(r.total - ridden);
        }
        if (finished) {
          raf.current = null;
          return;
        }
      }
      raf.current = requestAnimationFrame(tick);
    };

    if (raf.current != null) cancelAnimationFrame(raf.current);
    tick();
    return () => {
      if (raf.current != null) cancelAnimationFrame(raf.current);
    };
  }, [lat, lng, pingKey, route, roadless]);

  const mark = useMemo(() => <ScooterTop size={54} />, []);

  if (!placed.current && !roadless) return null;

  return (
    <>
      {line ? <Polyline key="road-edge" coordinates={line} strokeColor={colors.primaryDeep} strokeWidth={8} lineCap="round" lineJoin="round" zIndex={1} /> : null}
      {line ? <Polyline key="road" coordinates={line} strokeColor={colors.accent} strokeWidth={5} lineCap="round" lineJoin="round" zIndex={2} /> : null}
      <Marker
        key="rider"
        coordinate={frame.coord}
        anchor={{ x: 0.5, y: 0.5 }}
        zIndex={10}
        // Apple Maps ignores `rotation`, so iOS turns the view itself.
        flat={!isIOS}
        rotation={isIOS ? 0 : frame.heading}
        tracksViewChanges={tracks}
      >
        <View style={[styles.mark, isIOS ? { transform: [{ rotate: `${frame.heading}deg` }] } : null]}>{mark}</View>
      </Marker>
    </>
  );
}

const styles = StyleSheet.create({ mark: { alignItems: 'center', justifyContent: 'center' } });
