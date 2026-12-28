import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { io } from 'socket.io-client';
import { LIVE_EVENTS, LIVE_PATH, LIVE_SPREAD_MS, liveChangeOf, type LiveTag } from '../../contract';
import { api } from '../api/api';
import { API_URL, refreshToken } from '../api/baseQuery';
import { loadSession } from '../api/session';

type Tag = Parameters<typeof api.util.invalidateTags>[0][number];

/** What each change means for her pages (only what is loaded reloads). The boutique side isn't hers. */
const TAGS: Partial<Record<LiveTag, Tag[]>> = {
  orders: ['Orders', 'Rewards'],
  dressOrders: ['DressOrders'],
  notifications: ['Notifications'],
  config: ['Config'],
};

/** Back after the connection dropped: what may have moved meanwhile. */
const CATCH_UP: Tag[] = ['Orders', 'DressOrders', 'Notifications'];

/** The API server's address without /api: the socket lives at /socket.io beside it. */
const SERVER = API_URL.replace(/\/api$/, '');

/**
 * Live updates while she is logged in (WebSocket, see contract/live.ts): the boutique accepting her
 * booking, her order moving to stitching or out for delivery, a new notification, the admin changing
 * prices — the open page shows it without a reload. The server only says what changed; the page asks
 * the API again. No timers: the socket stays open and the server speaks when something happens.
 */
export function useLiveUpdates(signedIn: boolean) {
  const dispatch = useDispatch();

  useEffect(() => {
    if (!signedIn) return;
    const socket = io(SERVER, {
      path: LIVE_PATH,
      transports: ['websocket'],
      // Read fresh on every (re)connect: the access token is renewed every few minutes.
      auth: cb => cb({ token: loadSession()?.accessToken ?? '' }),
    });
    const timers = new Set<ReturnType<typeof setTimeout>>();

    let connectedBefore = false;
    socket.on('connect', () => {
      if (connectedBefore) dispatch(api.util.invalidateTags(CATCH_UP));
      connectedBefore = true;
    });

    // The server refuses an expired token: renew it once and connect again.
    let renewing = false;
    socket.on('connect_error', err => {
      if (err.message !== 'session_expired' || renewing || !loadSession()) return;
      renewing = true;
      void refreshToken().then(token => {
        renewing = false;
        if (token) socket.connect();
      });
    });

    socket.on(LIVE_EVENTS.changed, (raw: unknown) => {
      const change = liveChangeOf(raw);
      if (!change) return;
      const tags = [...new Set(change.tags.flatMap(t => TAGS[t] ?? []))];
      if (!tags.length) return;
      if (!change.everyone) {
        dispatch(api.util.invalidateTags(tags));
        return;
      }
      // Sent to every customer at once: each asks at its own moment, not all in the same second.
      const timer = setTimeout(() => {
        timers.delete(timer);
        dispatch(api.util.invalidateTags(tags));
      }, Math.random() * LIVE_SPREAD_MS);
      timers.add(timer);
    });

    return () => {
      timers.forEach(clearTimeout);
      socket.removeAllListeners();
      socket.close();
    };
  }, [signedIn, dispatch]);
}
