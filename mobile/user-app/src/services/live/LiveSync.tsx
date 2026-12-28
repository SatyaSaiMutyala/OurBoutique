import { useEffect } from 'react';
import { AppState } from 'react-native';
import { useDispatch } from 'react-redux';
import { io } from 'socket.io-client';
import { LIVE_EVENTS, LIVE_PATH, LIVE_SPREAD_MS, liveChangeOf, type LiveTag } from '../../contract';
import { useAccount } from '../../store/AccountProvider';
import { api } from '../api/api';
import { API_URL, refreshToken } from '../api/baseQuery';
import { loadSession } from '../api/session';

type Tag = Parameters<typeof api.util.invalidateTags>[0][number];

/** What each change means for her screens (only what is loaded reloads). The boutique side isn't hers. */
const TAGS: Partial<Record<LiveTag, Tag[]>> = {
  orders: ['Orders', 'Rewards'],
  dressOrders: ['DressOrders'],
  config: ['Config'],
};

/** Back after the connection dropped: what may have moved meanwhile. */
const CATCH_UP: Tag[] = ['Orders', 'DressOrders'];

/** The API server's address without /api: the socket lives at /socket.io beside it. */
const SERVER = API_URL.replace(/\/api$/, '');

/**
 * Live updates while she is logged in (WebSocket, see contract/live.ts): the boutique accepting her
 * booking, the measurements, stitching, out for delivery, the admin changing prices — the open screen
 * shows it at once. The server only says what changed; the screen asks the API again. No timers: the
 * socket stays open while the app is open and the server speaks when something happens. In the
 * background the phone may close it; coming back reconnects (and her orders reload on coming back
 * anyway).
 */
export function LiveSync() {
  const { signedIn } = useAccount();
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
      refreshToken().then(token => {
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
      // Sent to every customer at once: each phone asks at its own moment.
      const timer = setTimeout(() => {
        timers.delete(timer);
        dispatch(api.util.invalidateTags(tags));
      }, Math.random() * LIVE_SPREAD_MS);
      timers.add(timer);
    });

    // Back from the background: the phone may have dropped the connection meanwhile.
    const appState = AppState.addEventListener('change', next => {
      if (next === 'active' && !socket.connected) socket.connect();
    });

    return () => {
      appState.remove();
      timers.forEach(clearTimeout);
      socket.removeAllListeners();
      socket.close();
    };
  }, [signedIn, dispatch]);

  return null;
}
