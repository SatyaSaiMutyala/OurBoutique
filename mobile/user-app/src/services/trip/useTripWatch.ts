/**
 * The boutique's live trip to her, while Track order shows it: `trip:watch` on the live socket, then a
 * `trip:point` every few seconds while the boutique moves (contract/trips.ts). The watch's answer
 * carries the newest point, so the map is never empty on opening. Started, reached or ended →
 * `trip:changed`: the order reloads (its status, the "on the way" card).
 *
 * Only while the map is on screen and a trip is open; it sends nothing on a timer. The one clock here
 * re-reads "last seen … ago" while the boutique's phone is quiet (no request).
 */
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { useDispatch } from 'react-redux';
import { io } from 'socket.io-client';
import { isTripPoint, LIVE_PATH, TRIP_EVENTS, TRIP_STALE_MS, type MapPin, type TripPoint, type TripView, type TripWatchAck } from '../../contract';
import { api } from '../api/api';
import { API_URL, refreshToken } from '../api/baseQuery';
import { loadSession } from '../api/session';

const SERVER = API_URL.replace(/\/api$/, '');

export type TripWatch = {
  trip: TripView | null;
  pin: MapPin | null;
  /** The newest point (null until the boutique's phone sends one). */
  last: TripPoint | null;
  /** No point for 35 s: the map says when it last heard instead of an arrival time. */
  stale: boolean;
  /** Whole minutes since the newest point (null without one). */
  agoMin: number | null;
};

const pointOf = (raw: unknown, orderId: string): TripPoint | null => {
  const m = raw as { orderId?: unknown; lat?: unknown; lng?: unknown; accuracy?: unknown; at?: unknown } | null;
  if (!m || m.orderId !== orderId || typeof m.at !== 'string' || !isTripPoint(m)) return null;
  const { accuracy, at } = raw as { accuracy?: unknown; at: string };
  return { lat: m.lat, lng: m.lng, accuracy: typeof accuracy === 'number' ? accuracy : null, at };
};

export function useTripWatch(orderId: string, enabled: boolean, start: { trip: TripView | null; pin: MapPin | null }): TripWatch {
  const dispatch = useDispatch();
  const [trip, setTrip] = useState<TripView | null>(start.trip);
  const [pin, setPin] = useState<MapPin | null>(start.pin);
  const [last, setLast] = useState<TripPoint | null>(start.trip?.last ?? null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!enabled) return undefined;
    const socket = io(SERVER, {
      path: LIVE_PATH,
      transports: ['websocket'],
      auth: cb => cb({ token: loadSession()?.accessToken ?? '' }),
    });
    const watch = () => {
      socket.emit(TRIP_EVENTS.watch, { orderId }, (ack?: TripWatchAck) => {
        if (!ack?.ok) return;
        setTrip(ack.trip);
        setPin(ack.pin);
        if (ack.trip?.last) setLast(was => (was && was.at >= (ack.trip?.last?.at ?? '') ? was : (ack.trip?.last ?? null)));
      });
    };
    // On every connect: a reconnect is a new socket on the server, outside the trip's room.
    socket.on('connect', watch);
    socket.on(TRIP_EVENTS.point, (raw: unknown) => {
      const p = pointOf(raw, orderId);
      if (p) setLast(p);
    });
    socket.on(TRIP_EVENTS.changed, (raw: unknown) => {
      if ((raw as { orderId?: unknown } | null)?.orderId !== orderId) return;
      dispatch(api.util.invalidateTags(['Orders']));
      watch();
    });
    let renewing = false;
    socket.on('connect_error', err => {
      if (err.message !== 'session_expired' || renewing || !loadSession()) return;
      renewing = true;
      refreshToken().then(token => {
        renewing = false;
        if (token) socket.connect();
      });
    });
    const appState = AppState.addEventListener('change', next => {
      if (next === 'active' && !socket.connected) socket.connect();
    });
    return () => {
      appState.remove();
      socket.emit(TRIP_EVENTS.unwatch, { orderId });
      socket.removeAllListeners();
      socket.close();
    };
  }, [orderId, enabled, dispatch]);

  // "Last seen … ago": re-read once the point goes stale, then every 30 s while it stays quiet.
  const lastAt = last ? Date.parse(last.at) : null;
  useEffect(() => {
    if (!enabled || lastAt == null) return undefined;
    const goesStale = lastAt + TRIP_STALE_MS - Date.now();
    const timer = setTimeout(() => setNow(Date.now()), goesStale > 0 ? goesStale + 50 : 30_000);
    return () => clearTimeout(timer);
  }, [enabled, lastAt, now]);

  return {
    trip,
    pin,
    last,
    stale: lastAt != null && now - lastAt > TRIP_STALE_MS,
    agoMin: lastAt != null ? Math.max(0, Math.floor((now - lastAt) / 60_000)) : null,
  };
}
