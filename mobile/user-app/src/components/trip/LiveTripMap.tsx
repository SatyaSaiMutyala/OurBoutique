/**
 * Track order's live map: her door, the boutique's scooter riding the road (RiderOnRoute) and the road
 * still ahead, with the arrival time read off it. Same map as the partner app's trip screen (keep in
 * step): Google map on Android, Apple map on iPhone; the road from Google's Routes API on both, with the
 * key the admin sets in Settings (`mapsKey`). Without a key, or if Google cannot route, the scooter still
 * shows, with no line.
 *
 * Points come over the live socket (useTripWatch), not from requests. Routes API calls (each billed):
 * when the first point arrives, then every 3 minutes while the map stays open, sooner (not within 8 s)
 * when the boutique leaves the line. Never while the map is not on screen.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { distanceM, describeRoute, fetchDrivingRoute, liveTripWords, OFF_ROUTE_M, PLATFORM_SETTINGS, REROUTE_MIN_MS, ROUTE_REFRESH_MS, routeDue, snapTo, type Coord, type DrivingRoute, type TripKind } from '../../contract';
import type { TripWatch } from '../../services/trip/useTripWatch';
import { colors, createStyles } from '../../theme';
import { AppText, Icon, PressableScale } from '../common';
import { RiderOnRoute } from './RiderOnRoute';

/** Hyderabad, until a point or her pin arrives. */
const CITY: Coord = { latitude: 17.385, longitude: 78.4867 };
const DELTA = 0.02;
const EDGE = { top: 80, right: 50, bottom: 40, left: 50 };

type Props = {
  watch: TripWatch;
  kind: TripKind;
  /** "Meera Boutique" */
  boutique: string;
};

export function LiveTripMap({ watch, kind, boutique }: Props) {
  const styles = useStyles();
  const mapRef = useRef<MapView>(null);
  const [ready, setReady] = useState(false);
  const [following, setFollowing] = useState(true);
  const { pin, last } = watch;
  const dLat = pin?.lat;
  const dLng = pin?.lng;
  const doorCoord = dLat != null && dLng != null ? { latitude: dLat, longitude: dLng } : null;
  const myLat = last?.lat;
  const myLng = last?.lng;
  const hasMe = myLat != null && myLng != null;

  /* The road: asked for once, then only when due (routeDue). Only the newest request may set it. */
  const [road, setRoad] = useState<DrivingRoute | null>(null);
  const [roadless, setRoadless] = useState(false);
  const [left, setLeft] = useState<{ minutes: number | null; away: string } | null>(null);
  const roadRef = useRef<DrivingRoute | null>(null);
  const fetchedAt = useRef(0);
  const seq = useRef(0);

  useEffect(() => {
    roadRef.current = null;
    fetchedAt.current = 0;
    setRoad(null);
    setRoadless(false);
    setLeft(null);
  }, [dLat, dLng]);

  useEffect(() => {
    if (myLat == null || myLng == null || dLat == null || dLng == null) return;
    const here = { latitude: myLat, longitude: myLng };
    if (!routeDue(roadRef.current, here, fetchedAt.current, Date.now(), ROUTE_REFRESH_MS, REROUTE_MIN_MS, OFF_ROUTE_M)) return;
    fetchedAt.current = Date.now();
    seq.current += 1;
    const mine = seq.current;
    fetchDrivingRoute(here, { latitude: dLat, longitude: dLng }, PLATFORM_SETTINGS.mapsKey).then(next => {
      if (mine !== seq.current) return;
      if (next) {
        roadRef.current = next;
        setRoad(next);
        setRoadless(false);
      } else if (!roadRef.current) {
        setRoadless(true);
      }
    });
  }, [myLat, myLng, dLat, dLng]);

  useEffect(
    () => () => {
      seq.current += 1;
    },
    [],
  );

  const onProgress = useCallback((leftM: number) => {
    const next = describeRoute(roadRef.current, leftM);
    setLeft(was => (was?.minutes === next?.minutes && was?.away === next?.away ? was : next));
  }, []);

  /* Both ends in view; re-framed only when a quarter of the distance is gained or lost, the road
     arrives, or she hands the camera back (re-framing on every point makes the map twitch). */
  const fitted = useRef<{ ends: 'one' | 'both'; road: DrivingRoute | null; left: number | null } | null>(null);
  const fit = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    const door = dLat != null && dLng != null ? { latitude: dLat, longitude: dLng } : null;
    const ends = [door, hasMe ? { latitude: myLat, longitude: myLng } : null].filter((c): c is Coord => !!c);
    if (ends.length < 2) {
      const c = ends[0] ?? CITY;
      map.animateToRegion({ ...c, latitudeDelta: DELTA, longitudeDelta: DELTA });
      return;
    }
    const r = roadRef.current;
    const snap = r ? snapTo(r, ends[1] as Coord) : null;
    const ahead = r && snap ? r.pts.filter((_, i) => (r.cum[i] ?? 0) > snap.along) : [];
    map.fitToCoordinates([...ends, ...ahead], { edgePadding: EDGE, animated: true });
  }, [dLat, dLng, hasMe, myLat, myLng]);

  useEffect(() => {
    if (!ready || !following) return;
    if (!hasMe || dLat == null || dLng == null) {
      // One end only (her pin, or the scooter): centred on it once.
      if (!fitted.current) {
        fitted.current = { ends: 'one', road: null, left: null };
        fit();
      }
      return;
    }
    const gap = distanceM({ latitude: myLat, longitude: myLng }, { latitude: dLat, longitude: dLng });
    const was = fitted.current;
    if (was?.ends === 'both' && was.road === road && was.left != null && Math.abs(gap - was.left) < Math.max(40, was.left * 0.25)) return;
    fitted.current = { ends: 'both', road, left: gap };
    fit();
  }, [ready, following, hasMe, myLat, myLng, dLat, dLng, road, fit]);

  const letGo = useCallback(() => setFollowing(false), []);
  const recentre = () => {
    fitted.current = null;
    setFollowing(true);
  };

  const words = liveTripWords(kind, boutique, { hasPoint: !!last, stale: watch.stale, agoMin: watch.agoMin }, left?.minutes ?? null);
  const start = hasMe ? { latitude: myLat, longitude: myLng } : (doorCoord ?? CITY);
  const live = hasMe && !watch.stale;

  return (
    <View style={styles.card}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        mapPadding={{ top: 56, right: 0, bottom: 0, left: 0 }}
        initialRegion={{ ...start, latitudeDelta: DELTA, longitudeDelta: DELTA }}
        onMapReady={() => setReady(true)}
        onPanDrag={letGo}
        maxZoomLevel={18}
        pitchEnabled={false}
        rotateEnabled={false}
        toolbarEnabled={false}
        showsPointsOfInterests={false}
        showsIndoors={false}
      >
        {doorCoord ? (
          <Marker coordinate={doorCoord} anchor={{ x: 0.5, y: 1 }} zIndex={5} tracksViewChanges={false}>
            <View style={styles.door}>
              <View style={styles.bubble}>
                <AppText size={12} weight="bold" color="white" numberOfLines={1}>
                  Your home
                </AppText>
              </View>
              <View style={styles.beak} />
              <View style={styles.halo}>
                <View style={styles.drop}>
                  <Icon name="home" size={15} color="white" strokeWidth={2.2} />
                </View>
              </View>
            </View>
          </Marker>
        ) : null}
        {hasMe ? <RiderOnRoute lat={myLat} lng={myLng} pingKey={`${myLat},${myLng}`} route={road} roadless={roadless || !doorCoord} onProgress={onProgress} /> : null}
      </MapView>

      <View style={styles.banner} accessibilityLiveRegion="polite">
        <View style={[styles.dot, !live && styles.dotOff]} />
        <View style={styles.grow}>
          <AppText size={13} weight="bold" color="white" numberOfLines={1}>
            {words.title}
          </AppText>
          <AppText size={11} color="whiteMuted" numberOfLines={1}>
            {!watch.stale && hasMe && left?.away ? `${left.away} · ${words.line}` : words.line}
          </AppText>
        </View>
      </View>

      {!following ? (
        <PressableScale onPress={recentre} accessibilityRole="button" accessibilityLabel="Show them and your home on the map" style={styles.recentre}>
          <Icon name="mapPin" size={20} color="primary" strokeWidth={2.2} />
        </PressableScale>
      ) : null}
    </View>
  );
}

const LIFT = { shadowColor: colors.text, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.18, shadowRadius: 14, elevation: 5 };

const useStyles = createStyles(({ s }) => ({
  card: { height: s(260), borderRadius: s(18), overflow: 'hidden', borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surfaceMuted },
  banner: {
    ...LIFT,
    position: 'absolute',
    top: s(8),
    left: s(8),
    right: s(8),
    elevation: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(8),
    backgroundColor: colors.primaryDeep,
    borderRadius: s(14),
    paddingHorizontal: s(12),
    paddingVertical: s(8),
  },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.successBright },
  dotOff: { backgroundColor: colors.textSubtle },
  grow: { flex: 1, minWidth: 0 },
  door: { alignItems: 'center' },
  bubble: { maxWidth: 170, alignItems: 'center', backgroundColor: colors.primaryDeep, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5 },
  beak: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 7,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: colors.primaryDeep,
    marginBottom: 3,
  },
  halo: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.tintPink },
  drop: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary, borderWidth: 3, borderColor: colors.white },
  recentre: { ...LIFT, position: 'absolute', right: s(10), bottom: s(10), width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white },
}));
