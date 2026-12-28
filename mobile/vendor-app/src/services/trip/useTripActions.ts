import { useCallback } from 'react';
import { Linking } from 'react-native';
import { useSnackbar } from '../../components/feedback';
import type { VendorOrder } from '../../types/models';
import { useReachTripMutation, useStartTripMutation, useStopTripMutation } from '../api/api';
import { failureMessage } from '../api/baseQuery';
import { startTripTracking, stopTripTracking } from './tripTracking';
import { forgetTripToken, rememberTripToken } from './tripTokens';
import type { LiveFix } from './useLiveFix';

/** Google Maps directions to her pin (or her address when it has none), by two-wheeler. */
export function directionsUrl(order: Pick<VendorOrder, 'pin' | 'address'>): string {
  const to = order.pin ? `${order.pin.lat},${order.pin.lng}` : encodeURIComponent(order.address);
  return `https://www.google.com/maps/dir/?api=1&destination=${to}&travelmode=two-wheeler`;
}

/**
 * Start, Reached and End for an order's trip, with the server's sentence in the snackbar each time.
 * Each resolves to whether it went through.
 */
export function useTripActions() {
  const { showSnackbar } = useSnackbar();
  const [start, starting] = useStartTripMutation();
  const [reach, reaching] = useReachTripMutation();
  const [stop, stopping] = useStopTripMutation();
  const fail = useCallback((e: unknown) => showSnackbar({ message: failureMessage(e), type: 'error' }), [showSnackbar]);

  const startTrip = useCallback(
    async (id: string) => {
      try {
        const res = await start({ id }).unwrap();
        rememberTripToken(id, res.tripToken);
        // Android: the background service starts now, while the app is on screen (it must).
        startTripTracking(id, res.tripToken);
        if (res.message) showSnackbar({ message: res.message, type: 'success' });
        return true;
      } catch (e) {
        fail(e);
        return false;
      }
    },
    [start, showSnackbar, fail],
  );

  const reachTrip = useCallback(
    async (id: string, fix: LiveFix | null) => {
      try {
        const res = await reach({ id, ...(fix ? { lat: fix.lat, lng: fix.lng, accuracy: fix.accuracy } : {}) }).unwrap();
        forgetTripToken(id);
        stopTripTracking();
        if (res.message) showSnackbar({ message: res.message, type: 'success' });
        return true;
      } catch (e) {
        fail(e);
        return false;
      }
    },
    [reach, showSnackbar, fail],
  );

  const stopTrip = useCallback(
    async (id: string) => {
      try {
        const res = await stop({ id }).unwrap();
        forgetTripToken(id);
        stopTripTracking();
        if (res.message) showSnackbar({ message: res.message, type: 'info' });
        return true;
      } catch (e) {
        fail(e);
        return false;
      }
    },
    [stop, showSnackbar, fail],
  );

  const navigate = useCallback(
    (order: Pick<VendorOrder, 'pin' | 'address'>) => {
      Linking.openURL(directionsUrl(order)).catch(() => showSnackbar({ message: 'Couldn’t open Google Maps on this phone', type: 'error' }));
    },
    [showSnackbar],
  );

  return { startTrip, reachTrip, stopTrip, navigate, busy: starting.isLoading || reaching.isLoading || stopping.isLoading };
}
