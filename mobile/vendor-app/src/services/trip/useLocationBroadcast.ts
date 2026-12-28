/**
 * Live position during a trip, on iPHONE only. Android does this in a native service
 * (TripTrackingService.kt), because there JavaScript stops the moment another app is in front.
 *
 * iOS is different: an app receiving location with the `location` background mode (Info.plist) is
 * kept running — JavaScript and socket included — behind Google Maps or a locked screen, and iOS shows
 * its own blue location pill. So the point goes over the live socket: `trip:send` { orderId, lat, lng,
 * accuracy } every ~4 s while moving, the last one repeated every ~12 s while standing still. The ack's
 * `active: false` means the trip is over (reached, the order moved on, cancelled).
 */
import { useEffect } from 'react';
import { Alert, Linking, Platform } from 'react-native';
import Geolocation from '@react-native-community/geolocation';
import { io } from 'socket.io-client';
import { LIVE_PATH, TRIP_EVENTS, TRIP_HEARTBEAT_MS, TRIP_SEND_MS } from '../../contract';
import { API_URL, refreshToken } from '../api/baseQuery';
import { loadSession } from '../api/session';

const SERVER = API_URL.replace(/\/api$/, '');
const ERR_PERMISSION = 1;

type Fix = { lat: number; lng: number; accuracy: number | null };

export function useLocationBroadcast(orderId: string | null, onOver: () => void) {
  useEffect(() => {
    if (Platform.OS !== 'ios' || !orderId) return undefined;

    let cancelled = false;
    let watchId: number | null = null;
    let lastFix: Fix | null = null;
    let lastSentAt = 0;
    let told = false;

    const socket = io(SERVER, {
      path: LIVE_PATH,
      transports: ['websocket'],
      auth: cb => cb({ token: loadSession()?.accessToken ?? '' }),
    });

    const send = () => {
      if (!lastFix || !socket.connected) return;
      lastSentAt = Date.now();
      socket.emit(TRIP_EVENTS.send, { orderId, ...lastFix }, (res?: { ok?: boolean; active?: boolean }) => {
        if (!cancelled && res?.ok && res.active === false) onOver();
      });
    };
    // The first point may have arrived before the socket was up.
    socket.on('connect', send);
    // An expired login: renew it once and connect again (the same as LiveSync).
    let renewing = false;
    socket.on('connect_error', err => {
      if (err.message !== 'session_expired' || renewing || !loadSession()) return;
      renewing = true;
      refreshToken().then(token => {
        renewing = false;
        if (token && !cancelled) socket.connect();
      });
    });

    // Standing still: repeat the last point so her map does not read "offline".
    const heartbeat = setInterval(() => {
      if (Date.now() - lastSentAt >= TRIP_HEARTBEAT_MS) send();
    }, 3000);

    const explain = () => {
      if (told || cancelled) return;
      told = true;
      Alert.alert('Location permission needed', 'The customer can’t see you on the map until you allow location. Open Settings to allow it.', [
        { text: 'Not now', style: 'cancel' },
        { text: 'Open Settings', onPress: () => Linking.openSettings().catch(() => undefined) },
      ]);
    };

    const watch = () => {
      if (cancelled || watchId != null) return;
      // The library only switches background updates on when it is told not to ask for permission itself
      // — which is settled by now.
      Geolocation.setRNConfiguration({ skipPermissionRequests: true, authorizationLevel: 'whenInUse', enableBackgroundLocationUpdates: true });
      watchId = Geolocation.watchPosition(
        ({ coords }) => {
          if (typeof coords?.latitude !== 'number' || typeof coords?.longitude !== 'number') return;
          lastFix = { lat: coords.latitude, lng: coords.longitude, accuracy: typeof coords.accuracy === 'number' ? coords.accuracy : null };
          if (Date.now() - lastSentAt >= TRIP_SEND_MS) send();
        },
        err => {
          // No longer known to be true, so stop repeating it.
          lastFix = null;
          if (err?.code === ERR_PERMISSION) explain();
        },
        { enableHighAccuracy: true, distanceFilter: 0 },
      );
    };

    Geolocation.setRNConfiguration({ skipPermissionRequests: false, authorizationLevel: 'whenInUse', enableBackgroundLocationUpdates: true });
    Geolocation.requestAuthorization(watch, explain);

    return () => {
      cancelled = true;
      clearInterval(heartbeat);
      if (watchId != null) Geolocation.clearWatch(watchId);
      // Every other screen expects the library to ask when it needs to, and no background updates.
      Geolocation.setRNConfiguration({ skipPermissionRequests: false, authorizationLevel: 'whenInUse', enableBackgroundLocationUpdates: false });
      socket.removeAllListeners();
      socket.close();
    };
  }, [orderId, onOver]);
}
