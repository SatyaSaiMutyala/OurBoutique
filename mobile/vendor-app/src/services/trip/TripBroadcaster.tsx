/**
 * Keeps the boutique's live location in step with its open trip. Renders nothing.
 *
 * The trip decides, not the screen: the visit and delivery flows are a stack of screens, and sharing
 * must not depend on which one is on top. So this sits beside the navigator, finds the order with an
 * open trip (from the orders the app already loaded — no request of its own) and makes sure the
 * customer can see the boutique for exactly that long.
 *
 * Android: a native service does the work (tripTracking.ts) and this only starts and stops it. It is
 * NOT stopped when this unmounts — that is the partner swiping the app away mid-trip, the very case it
 * is for; the server's `active: false` stops it. iPhone: useLocationBroadcast.ts.
 */
import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { useDispatch } from 'react-redux';
import { api, useStartTripMutation } from '../api/api';
import { useOrders, usePartner } from '../../store';
import { startTripTracking, stopTripTracking } from './tripTracking';
import { rememberTripToken, tripTokenFor } from './tripTokens';
import { useLocationBroadcast } from './useLocationBroadcast';

export function TripBroadcaster() {
  const { signedIn } = usePartner();
  const { orders, loading } = useOrders();
  const dispatch = useDispatch();
  const [startTrip] = useStartTripMutation();

  const open = signedIn ? orders.find(o => o.trip && !o.trip.endedAt) : undefined;
  const orderId = open?.id ?? null;
  const known = signedIn && !loading;

  useEffect(() => {
    if (!known) return undefined;
    if (!orderId) {
      stopTripTracking();
      return undefined;
    }
    let gone = false;
    const start = async () => {
      // Started on another phone, or the app was closed since: the same call gives this trip's token
      // again (no new trip, no second message to the customer).
      let token = tripTokenFor(orderId);
      if (!token) {
        const res = await startTrip({ id: orderId })
          .unwrap()
          .catch(() => null);
        if (!res || gone) return;
        token = res.tripToken;
        rememberTripToken(orderId, token);
      }
      await startTripTracking(orderId, token);
    };
    start();
    // Back on screen: permission may have been given in Settings, or the phone may have stopped the
    // service. Starting twice is harmless.
    const sub = AppState.addEventListener('change', next => {
      if (next === 'active') start();
    });
    return () => {
      gone = true;
      sub.remove();
    };
  }, [known, orderId, startTrip]);

  // Signed out: stop sharing. Not on the first render, where the session is still loading.
  const was = useRef<boolean | null>(null);
  useEffect(() => {
    if (was.current && !signedIn) stopTripTracking();
    was.current = signedIn;
  }, [signedIn]);

  // iPhone: the server said the trip is over — load the order to show it.
  const onOver = useCallback(() => {
    dispatch(api.util.invalidateTags(['Orders']));
  }, [dispatch]);
  useLocationBroadcast(orderId, onOver);

  return null;
}
