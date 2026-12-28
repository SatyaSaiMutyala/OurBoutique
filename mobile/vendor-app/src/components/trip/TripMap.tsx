/**
 * The map on the trip screen: the customer's door, the boutique's scooter riding the road (RiderOnRoute)
 * and the road still ahead, with the arrival time read off it. Google map on Android, Apple map on
 * iPhone (as the Trustlab apps); the road comes from Google's Routes API on both, with the key the admin
 * sets in Settings (`mapsKey`). Without a key, or if Google cannot route, the scooter still shows, with
 * no line. "Navigate" hands the turns to Google Maps.
 *
 * Routes API calls (each one is billed): when the map opens, then every 3 minutes while it stays open,
 * sooner (not within 8 s) when the boutique leaves the line. Never while the map is not on screen.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { distanceM, describeRoute, fetchDrivingRoute, OFF_ROUTE_M, PLATFORM_SETTINGS, REROUTE_MIN_MS, ROUTE_REFRESH_MS, routeDue, snapTo, type Coord, type DrivingRoute, type MapPin } from '../../contract';
import { colors } from '../../theme';
import { AppText, Icon, PressableScale } from '../common';
import { RiderOnRoute } from './RiderOnRoute';

/** Hyderabad, until the phone knows where it is (an address without a pin). */
const CITY: Coord = { latitude: 17.385, longitude: 78.4867 };
const DELTA = 0.02;
const EDGE = { top: 90, right: 50, bottom: 50, left: 50 };

type Props = {
  door: MapPin | null;
  me: { lat: number; lng: number } | null;
  /** "Priya's home" */
  label: string;
  area?: string;
  /** How much of the map a sheet covers at the bottom, so the route stays above it. */
  bottom?: number;
  onNavigate: () => void;
};

export function TripMap({ door, me, label, area, bottom = 0, onNavigate }: Props) {
  const mapRef = useRef<MapView>(null);
  const [ready, setReady] = useState(false);
  const [following, setFollowing] = useState(true);
  const doorCoord = door ? { latitude: door.lat, longitude: door.lng } : null;
  const dLat = doorCoord?.latitude;
  const dLng = doorCoord?.longitude;
  const myLat = me?.lat;
  const myLng = me?.lng;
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
     arrives, or the partner hands the camera back (re-framing on every point makes the map twitch). */
  const fitted = useRef<{ road: DrivingRoute | null; left: number | null } | null>(null);
  const fit = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    const ends = [doorCoord, hasMe ? { latitude: myLat, longitude: myLng } : null].filter((c): c is Coord => !!c);
    if (ends.length < 2) {
      const c = ends[0] ?? CITY;
      map.animateToRegion({ ...c, latitudeDelta: DELTA, longitudeDelta: DELTA });
      return;
    }
    const r = roadRef.current;
    const snap = r ? snapTo(r, ends[1] as Coord) : null;
    const ahead = r && snap ? r.pts.filter((_, i) => (r.cum[i] ?? 0) > snap.along) : [];
    map.fitToCoordinates([...ends, ...ahead], { edgePadding: { ...EDGE, bottom: EDGE.bottom + bottom }, animated: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- doorCoord is rebuilt from dLat/dLng
  }, [dLat, dLng, hasMe, myLat, myLng, bottom]);

  useEffect(() => {
    if (!ready || !following) return;
    if (!hasMe || !doorCoord) {
      if (!fitted.current) {
        fitted.current = { road: null, left: null };
        fit();
      }
      return;
    }
    const gap = distanceM({ latitude: myLat, longitude: myLng }, doorCoord);
    const was = fitted.current;
    if (was && was.road === road && was.left != null && Math.abs(gap - was.left) < Math.max(40, was.left * 0.25)) return;
    fitted.current = { road, left: gap };
    fit();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- doorCoord is rebuilt from dLat/dLng
  }, [ready, following, hasMe, myLat, myLng, dLat, dLng, road, fit]);

  const letGo = useCallback(() => setFollowing(false), []);
  const recentre = () => {
    fitted.current = null;
    setFollowing(true);
  };

  const title = !hasMe ? 'Finding you…' : left?.minutes === 0 ? 'You are here' : left?.minutes != null ? `Arriving in ${left.minutes} ${left.minutes === 1 ? 'min' : 'mins'}` : 'On the way';
  const start = hasMe ? { latitude: myLat, longitude: myLng } : (doorCoord ?? CITY);

  return (
    <View style={StyleSheet.absoluteFill}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        mapPadding={{ top: 64, right: 0, bottom, left: 0 }}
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
                  {label}
                </AppText>
                {area ? (
                  <AppText size={10} color="whiteMuted" numberOfLines={1}>
                    {area}
                  </AppText>
                ) : null}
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

      <View style={styles.banner}>
        <View style={[styles.dot, !hasMe && styles.dotOff]} />
        <View style={styles.grow}>
          <AppText size={13} weight="bold" color="white" numberOfLines={1}>
            {title}
          </AppText>
          {left?.away ? (
            <AppText size={11} color="whiteMuted" numberOfLines={1}>
              {left.away}
            </AppText>
          ) : null}
        </View>
        <PressableScale onPress={onNavigate} accessibilityRole="button" accessibilityLabel="Navigate in Google Maps" hitSlop={6} style={styles.nav}>
          <Icon name="navigation" size={14} color="primaryDeep" strokeWidth={2.2} />
          <AppText size={12} weight="bold" color="primaryDeep">
            Navigate
          </AppText>
        </PressableScale>
      </View>

      {!following ? (
        <PressableScale onPress={recentre} accessibilityRole="button" accessibilityLabel="Show you and the customer on the map" style={[styles.recentre, { bottom: bottom + 12 }]}>
          <Icon name="mapPin" size={20} color="primary" strokeWidth={2.2} />
        </PressableScale>
      ) : null}
    </View>
  );
}

const LIFT = { shadowColor: '#2B1630', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.18, shadowRadius: 14, elevation: 5 };

const styles = StyleSheet.create({
  banner: {
    ...LIFT,
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    elevation: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.primaryDeep,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.successBright },
  dotOff: { backgroundColor: colors.textSubtle },
  grow: { flex: 1, minWidth: 0 },
  nav: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.white, borderRadius: 100, paddingHorizontal: 10, paddingVertical: 6 },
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
  halo: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(142,22,85,0.18)' },
  drop: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary, borderWidth: 3, borderColor: colors.white },
  recentre: { ...LIFT, position: 'absolute', right: 10, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white },
});
