/**
 * The live trip on the admin's order page: the customer's door, the boutique riding the road and the
 * road still ahead, with the arrival time read off it (the customer's live map — keep in step).
 * Without the Google Maps key in Settings (or if Google can't load) the card still says where the
 * trip is, with no map.
 *
 * Points come over the live socket (useTripWatch), not from requests. Routes API calls (each billed):
 * when the first point arrives, then every 3 minutes while the map stays open, sooner (not within 8 s)
 * when the boutique leaves the line. Never while the map is not on the page.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import MyLocationRoundedIcon from '@mui/icons-material/MyLocationRounded';
import { Box, ButtonBase, Typography } from '@mui/material';
import {
  describeRoute,
  distanceM,
  fetchDrivingRoute,
  liveTripWords,
  OFF_ROUTE_M,
  REROUTE_MIN_MS,
  ROUTE_REFRESH_MS,
  routeDue,
  snapTo,
  type Coord,
  type DrivingRoute,
  type MapPin,
  type TripView,
} from '../../contract';
import { useGetSettingsQuery } from '../../api';
import { useTripWatch } from '../../live/useTripWatch';
import { createRider, type Rider } from '../../maps/rider';
import { useGoogleMaps } from '../../maps/useGoogleMaps';
import { colors } from '../../theme';

const SHADOW = '0 6px 18px rgba(46,6,40,0.16)';

/** Hyderabad, until a point or her pin arrives. */
const CITY = { lat: 17.385, lng: 78.4867 };
const PAD = { top: 80, right: 50, bottom: 40, left: 50 };

type Props = { orderId: string; boutique: string; customer: string; trip: TripView; pin: MapPin | null; height?: number };

export function LiveTripMap({ orderId, boutique, customer, trip, pin: bookedPin, height = 300 }: Props) {
  const watch = useTripWatch(orderId, true, { trip, pin: bookedPin });
  const maps = useGoogleMaps();
  const mapsKey = useGetSettingsQuery().data?.mapsKey ?? '';
  const noKey = !mapsKey;
  const box = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const rider = useRef<Rider | null>(null);
  const [following, setFollowing] = useState(true);
  const { pin, last } = watch;
  const kind = watch.trip?.kind ?? trip.kind;
  const dLat = pin?.lat;
  const dLng = pin?.lng;
  const myLat = last?.lat;
  const myLng = last?.lng;
  const hasMe = myLat != null && myLng != null;

  /* The map, its door and its rider: made once Google has loaded. */
  useEffect(() => {
    if (!maps || !box.current) return undefined;
    const m = new maps.Map(box.current, {
      center: CITY,
      zoom: 14,
      maxZoom: 18,
      disableDefaultUI: true,
      zoomControl: true,
      clickableIcons: false,
      gestureHandling: 'cooperative',
    });
    const drag = m.addListener('dragstart', () => setFollowing(false));
    setMap(m);
    return () => {
      drag.remove();
      setMap(null);
    };
  }, [maps]);

  useEffect(() => {
    if (!maps || !map || dLat == null || dLng == null) return undefined;
    const door = new maps.Marker({
      map,
      position: { lat: dLat, lng: dLng },
      zIndex: 5,
      title: `${customer}'s home`,
      label: { text: 'Home', color: '#FFFFFF', fontSize: '11px', fontWeight: '700' },
      icon: { path: maps.SymbolPath.CIRCLE, scale: 16, fillColor: colors.plum, fillOpacity: 1, strokeColor: '#FFFFFF', strokeWeight: 3 },
    });
    return () => door.setMap(null);
  }, [maps, map, dLat, dLng, customer]);

  /* The road: asked for once, then only when due (routeDue). Only the newest request may set it. */
  const [road, setRoad] = useState<DrivingRoute | null>(null);
  const [roadless, setRoadless] = useState(false);
  const [left, setLeft] = useState<{ minutes: number | null; away: string } | null>(null);
  const roadRef = useRef<DrivingRoute | null>(null);
  const fetchedAt = useRef(0);
  const seq = useRef(0);

  // Her pin moved (or arrived): the old road no longer leads there.
  const doorKey = `${dLat},${dLng}`;
  const [roadFor, setRoadFor] = useState(doorKey);
  if (roadFor !== doorKey) {
    setRoadFor(doorKey);
    setRoad(null);
    setRoadless(false);
    setLeft(null);
  }
  useEffect(() => {
    roadRef.current = null;
    fetchedAt.current = 0;
  }, [doorKey]);

  useEffect(() => {
    // No map on the page (no key): no road either.
    if (!maps || myLat == null || myLng == null || dLat == null || dLng == null) return;
    const here = { latitude: myLat, longitude: myLng };
    if (!routeDue(roadRef.current, here, fetchedAt.current, Date.now(), ROUTE_REFRESH_MS, REROUTE_MIN_MS, OFF_ROUTE_M)) return;
    fetchedAt.current = Date.now();
    seq.current += 1;
    const mine = seq.current;
    void fetchDrivingRoute(here, { latitude: dLat, longitude: dLng }, mapsKey).then(next => {
      if (mine !== seq.current) return;
      if (next) {
        roadRef.current = next;
        setRoad(next);
        setRoadless(false);
      } else if (!roadRef.current) {
        setRoadless(true);
      }
    });
  }, [maps, mapsKey, myLat, myLng, dLat, dLng]);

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

  useEffect(() => {
    if (!maps || !map) return undefined;
    const r = createRider(maps, map, onProgress);
    rider.current = r;
    return () => {
      r.destroy();
      rider.current = null;
    };
  }, [maps, map, onProgress]);

  useEffect(() => {
    if (!map || myLat == null || myLng == null) return;
    rider.current?.update({ lat: myLat, lng: myLng, pingKey: `${myLat},${myLng},${last?.at ?? ''}`, route: road, roadless: roadless || dLat == null });
  }, [map, myLat, myLng, last?.at, road, roadless, dLat]);

  /* Both ends in view; re-framed only when a quarter of the distance is gained or lost, the road
     arrives, or she hands the camera back. */
  const fitted = useRef<{ ends: 'one' | 'both'; road: DrivingRoute | null; left: number | null } | null>(null);
  useEffect(() => {
    if (!maps || !map || !following) return;
    const door = dLat != null && dLng != null ? { latitude: dLat, longitude: dLng } : null;
    const me = hasMe ? { latitude: myLat, longitude: myLng } : null;
    if (!door || !me) {
      if (fitted.current) return;
      fitted.current = { ends: 'one', road: null, left: null };
      const c = me ?? door;
      map.setCenter(c ? { lat: c.latitude, lng: c.longitude } : CITY);
      map.setZoom(15);
      return;
    }
    const gap = distanceM(me, door);
    const was = fitted.current;
    if (was?.ends === 'both' && was.road === road && was.left != null && Math.abs(gap - was.left) < Math.max(40, was.left * 0.25)) return;
    fitted.current = { ends: 'both', road, left: gap };
    const r = roadRef.current;
    const snap = r ? snapTo(r, me) : null;
    const ahead: Coord[] = r && snap ? r.pts.filter((_, i) => (r.cum[i] ?? 0) > snap.along) : [];
    const bounds = new maps.LatLngBounds();
    for (const c of [door, me, ...ahead]) bounds.extend({ lat: c.latitude, lng: c.longitude });
    map.fitBounds(bounds, PAD);
  }, [maps, map, following, hasMe, myLat, myLng, dLat, dLng, road]);

  const recentre = () => {
    fitted.current = null;
    setFollowing(true);
  };

  // The customer's banner words, said about her for the admin.
  const words = liveTripWords(kind, boutique, { hasPoint: !!last, stale: watch.stale, agoMin: watch.agoMin }, left?.minutes ?? null);
  const live = hasMe && !watch.stale;
  const going = `${boutique} → ${customer}’s home · ${kind === 'visit' ? 'home visit' : 'delivery'}`;
  const said = live ? going : words.line;
  const line = live && left?.away ? `${left.away} · ${said}` : said;

  const banner = (
    <Box
      role="status"
      aria-live="polite"
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        bgcolor: colors.plumDeep,
        color: '#FFFFFF',
        borderRadius: '14px',
        px: 1.5,
        py: 1,
        boxShadow: SHADOW,
        ...(maps ? { position: 'absolute', top: 8, left: 8, right: 8, zIndex: 2 } : {}),
      }}
    >
      <Box sx={{ width: 8, height: 8, borderRadius: '50%', flexShrink: 0, bgcolor: live ? '#3FB37F' : '#8A7A8E' }} />
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography noWrap sx={{ fontSize: 13, fontWeight: 700, lineHeight: 1.4 }}>
          {words.title}
        </Typography>
        <Typography noWrap sx={{ fontSize: 11, opacity: 0.82, lineHeight: 1.4 }}>
          {line}
        </Typography>
      </Box>
    </Box>
  );

  if (!maps)
    return (
      <Box data-testid="live-trip">
        {banner}
        {noKey && <Typography sx={{ mt: 1, fontSize: 12.5, color: colors.muted }}>Add the Google Maps key in Settings to see the map.</Typography>}
      </Box>
    );

  return (
    <Box
      data-testid="live-trip"
      sx={{ position: 'relative', height, borderRadius: '18px', overflow: 'hidden', border: `1px solid ${colors.border}`, bgcolor: colors.tint }}
    >
      <Box ref={box} data-testid="live-trip-map" sx={{ position: 'absolute', inset: 0 }} />
      {banner}
      {!following && (
        <ButtonBase
          onClick={recentre}
          aria-label="Show the boutique and the customer on the map"
          sx={{
            position: 'absolute',
            right: 10,
            bottom: 10,
            zIndex: 2,
            width: 44,
            height: 44,
            borderRadius: '50%',
            bgcolor: '#FFFFFF',
            color: colors.plum,
            boxShadow: SHADOW,
          }}
        >
          <MyLocationRoundedIcon fontSize="small" />
        </ButtonBase>
      )}
    </Box>
  );
}
