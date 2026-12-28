import type { Server as HttpServer } from 'node:http';
import { Server, type Socket } from 'socket.io';
import { corsOrigins } from '../config/env.js';
import { LIVE_PATH } from '../contract/index.js';
import { ApiError } from '../lib/ApiError.js';
import { logLine } from '../lib/log.js';
import { verifyAccessToken } from '../lib/tokens.js';
import { loadAccount, type AuthContext } from '../middlewares/auth.js';
import { tripSocket } from '../modules/trips/trips.socket.js';

/**
 * The WebSocket server (socket.io), on the same port as the API.
 *
 * Every socket logs in with the app's access token in the handshake (`auth: { token }`), checked
 * exactly like an API request: the signature, then the account itself (a blocked customer or a
 * switched-off admin can't connect). It then joins its own rooms and nothing else:
 *
 *   customer:<id>   one customer's phones and browser tabs
 *   partner:<id>    one boutique's partner app (the partner account id)
 *   admins          every admin panel
 *   customers       every customer (an admin's save that all of them show)
 *   partners        every boutique
 *
 * No socket can ask to join a room: what it hears follows from who it is. Live trips add their own
 * checked rooms (realtime/trips.ts).
 */

export type LiveSocket = Socket & { data: { auth: AuthContext } };

let io: Server | null = null;

export const roomOf = (type: AuthContext['type'], id: string) => `${type}:${id}`;

/** Things that join their own events to each socket once it is logged in (trips). */
const handlers: Array<(socket: LiveSocket) => void> = [tripSocket];
export function onLiveSocket(handler: (socket: LiveSocket) => void) {
  handlers.push(handler);
}

export function attachRealtime(server: HttpServer): Server {
  const hub = new Server(server, {
    path: LIVE_PATH,
    // Same sites as the API's CORS; the mobile apps send no Origin and are always allowed.
    cors: { origin: (origin, cb) => cb(null, !origin || corsOrigins.includes(origin)), credentials: true },
    // A socket only receives: nothing large ever comes in.
    maxHttpBufferSize: 16 * 1024,
    // socket.io's own heartbeat, so a dead connection is noticed and the app reconnects.
    pingInterval: 25_000,
    pingTimeout: 20_000,
  });

  hub.use(async (socket, next) => {
    const raw = (socket.handshake.auth as { token?: unknown } | undefined)?.token;
    const claims = typeof raw === 'string' ? verifyAccessToken(raw) : null;
    if (!claims) return next(new Error('session_expired'));
    try {
      const auth = await loadAccount(claims.typ, claims.sub);
      if (!auth) return next(new Error('session_expired'));
      (socket as LiveSocket).data.auth = auth;
      next();
    } catch (err) {
      // Blocked, rejected or switched off: the app hears the same code as from the API.
      next(new Error(err instanceof ApiError && err.code ? err.code : 'forbidden'));
    }
  });

  hub.on('connection', raw => {
    const socket = raw as LiveSocket;
    const { type, id } = socket.data.auth;
    void socket.join([roomOf(type, id), type === 'admin' ? 'admins' : `${type}s`]);
    for (const handler of handlers) handler(socket);
  });

  io = hub;
  logLine('info', 'realtime_ready', { path: LIVE_PATH });
  return hub;
}

/** The running server, or null (tests and scripts that never start one: then nothing is sent). */
export function hub(): Server | null {
  return io;
}

/** Tests: stop and forget the server. */
export async function closeRealtime() {
  const hubNow = io;
  io = null;
  if (hubNow) await new Promise<void>(r => void hubNow.close(() => r()));
}
