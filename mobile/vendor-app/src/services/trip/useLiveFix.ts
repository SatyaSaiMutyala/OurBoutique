/**
 * The phone's own position, live, while the trip screen is on top — for its "Reached" check (within
 * 200 m of her pin) and to draw the boutique on its own map. Foreground only, and separate from the
 * sending (TripTrackingService on Android, useLocationBroadcast on iPhone): this only tells the screen
 * where the phone is. Stops when the screen loses focus.
 */
import { useCallback, useState } from 'react';
import Geolocation from '@react-native-community/geolocation';
import { useFocusEffect } from '@react-navigation/native';

const ERR_PERMISSION = 1;

export type LiveFix = { lat: number; lng: number; accuracy: number | null };

export function useLiveFix(enabled = true): { fix: LiveFix | null; denied: boolean } {
  const [fix, setFix] = useState<LiveFix | null>(null);
  const [denied, setDenied] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (!enabled) return undefined;
      const id = Geolocation.watchPosition(
        ({ coords }) => {
          if (typeof coords?.latitude !== 'number' || typeof coords?.longitude !== 'number') return;
          setDenied(false);
          setFix({ lat: coords.latitude, lng: coords.longitude, accuracy: typeof coords.accuracy === 'number' ? coords.accuracy : null });
        },
        err => {
          if (err?.code === ERR_PERMISSION) setDenied(true);
        },
        { enableHighAccuracy: true, distanceFilter: 5, interval: 4000, fastestInterval: 2000 },
      );
      return () => Geolocation.clearWatch(id);
    }, [enabled]),
  );

  return { fix, denied };
}
