/* GENERATED from shared/contract — do not edit here. Run `node scripts/sync-contract.mjs`. */
/**
 * LIVE UPDATES over a WebSocket (socket.io, path /socket.io on the API server).
 *
 * One socket per signed-in app. It logs in with the same access token as the API
 * (`auth: { token }` in the handshake) and joins its own room, so it only ever hears about its
 * own orders. The server never sends the data itself: it says WHAT changed (`changed` with tags,
 * and the id when there is one) and the app asks again over the usual API. So a screen only ever
 * shows what the API returned, and a missed message costs a stale screen, never wrong data.
 *
 * Nothing here is timed: every message comes from someone's action (a status change, a payment,
 * an admin's save). The only timed traffic is a trip's live location (see trips), which the user
 * approved for the length of a trip only.
 */

/** What changed. Each app maps these to the screens (RTK Query tags) it has to load again. */
export type LiveTag =
  /** A tailoring order: its status, visit, payment, delivery or review. */
  | 'orders'
  /** A ready-made dress order. */
  | 'dressOrders'
  /** A boutique's dresses (approved, rejected, waiting for approval). */
  | 'dresses'
  /** The boutique's wallet or withdrawals. */
  | 'wallet'
  /** The boutique itself (approval, deposit, free bookings), or for admins the boutiques list. */
  | 'boutique'
  /** The in-app notification list (the bell). */
  | 'notifications'
  /** What every app shows: settings, services, offers, content (GET /api/config). */
  | 'config';

export const LIVE_TAGS: readonly LiveTag[] = ['orders', 'dressOrders', 'dresses', 'wallet', 'boutique', 'notifications', 'config'];

/** Server → app: "this changed, ask again". `everyone` = sent to every app at once (spread the reloads). */
export type LiveChange = { tags: LiveTag[]; id?: string; everyone?: boolean };

/** The socket's event names, in one place for the server and every app. */
export const LIVE_EVENTS = {
  changed: 'changed',
} as const;

/** The socket.io path on the API server. */
export const LIVE_PATH = '/socket.io';

/**
 * An app reloads `everyone` changes (an admin's save that every app shows) at a random moment within
 * this long, so a thousand phones don't all ask the server in the same second.
 */
export const LIVE_SPREAD_MS = 5000;

/** Away from the app longer than this (in the background, offline): reload what moves on coming back. */
export const LIVE_AWAY_MS = 5000;

/** Reads a `changed` message; anything else → null. */
export function liveChangeOf(raw: unknown): LiveChange | null {
  if (!raw || typeof raw !== 'object') return null;
  const { tags, id, everyone } = raw as { tags?: unknown; id?: unknown; everyone?: unknown };
  if (!Array.isArray(tags)) return null;
  const known = tags.filter((t): t is LiveTag => typeof t === 'string' && (LIVE_TAGS as readonly string[]).includes(t));
  if (!known.length) return null;
  return { tags: known, ...(typeof id === 'string' && id ? { id } : {}), ...(everyone === true ? { everyone: true } : {}) };
}
