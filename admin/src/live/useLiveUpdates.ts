import { useEffect } from 'react';
import { io } from 'socket.io-client';
import { api } from '../api';
import { API_URL, refreshToken } from '../api/baseQuery';
import { loadSession } from '../api/session';
import { LIVE_EVENTS, LIVE_PATH, liveChangeOf, type LiveTag } from '../contract';
import { useAppDispatch } from '../store/hooks';

type Tag = Parameters<typeof api.util.invalidateTags>[0][number];

/** What each change means for the panel's pages (only the ones open on screen load again). */
const TAGS: Record<LiveTag, Tag[]> = {
  orders: ['Orders', 'Payments', 'Money', 'Reviews', 'Customers'],
  dressOrders: ['DressOrders', 'Payments', 'Money'],
  dresses: ['Dresses'],
  wallet: ['Withdrawals', 'Wallets', 'Money'],
  boutique: ['Boutiques'],
  notifications: ['Notifications'],
  config: ['Settings', 'Services', 'Coupons', 'Content'],
};

/** Back after the connection dropped: anything may have moved meanwhile. */
const CATCH_UP: Tag[] = ['Orders', 'DressOrders', 'Dresses', 'Boutiques', 'Withdrawals', 'Money', 'Notifications'];

/** The API server's address without /api: the socket lives at /socket.io beside it. */
const SERVER = API_URL.replace(/\/api$/, '');

/**
 * Live updates for the admin panel (WebSocket, see contract/live.ts). A booking, a payment or a boutique
 * moving an order shows up on the open page and in the badges without reloading. The server only says
 * what changed; the pages load it again over the API, so they never show anything the API didn't return.
 * No timers: the socket stays open and the server speaks when something happens.
 */
export function useLiveUpdates() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const socket = io(SERVER, {
      path: LIVE_PATH,
      transports: ['websocket'],
      // Read fresh on every (re)connect: the access token is renewed every few minutes.
      auth: cb => cb({ token: loadSession()?.accessToken ?? '' }),
    });

    let connectedBefore = false;
    socket.on('connect', () => {
      if (connectedBefore) dispatch(api.util.invalidateTags(CATCH_UP));
      connectedBefore = true;
    });

    // The server refuses an expired token; renew it once and try again (the API does the same).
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
      const tags = [...new Set(change.tags.flatMap(t => TAGS[t]))];
      if (tags.length) dispatch(api.util.invalidateTags(tags));
    });

    return () => {
      socket.removeAllListeners();
      socket.close();
    };
  }, [dispatch]);
}
