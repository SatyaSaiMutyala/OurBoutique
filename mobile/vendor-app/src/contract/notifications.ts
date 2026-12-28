/* GENERATED from shared/contract — do not edit here. Run `node scripts/sync-contract.mjs`. */
/**
 * Notifications (Phase 8): every account has an in-app list, and the same message is pushed to its
 * phones (Firebase). `data` says what it is about, so an app can open the right screen and load that
 * data again. Values are strings (push data can only carry strings).
 */
export type PushKind = 'order' | 'dressOrder' | 'dress' | 'wallet' | 'boutique' | 'broadcast';

export type PushData = {
  kind: PushKind;
  /** The order, dress order or dress it is about. */
  id?: string;
};

export const PUSH_KINDS: readonly PushKind[] = ['order', 'dressOrder', 'dress', 'wallet', 'boutique', 'broadcast'];

/** Reads the data of a push or of a notification; anything else → null. */
export function pushDataOf(raw: unknown): PushData | null {
  if (!raw || typeof raw !== 'object') return null;
  const { kind, id } = raw as { kind?: unknown; id?: unknown };
  if (typeof kind !== 'string' || !(PUSH_KINDS as readonly string[]).includes(kind)) return null;
  return { kind: kind as PushKind, ...(typeof id === 'string' && id ? { id } : {}) };
}

/** GET /notifications */
export type NotificationView = {
  id: string;
  title: string;
  body: string;
  data: PushData | null;
  readAt: string | null;
  createdAt: string;
};

/** Who an admin broadcast goes to. */
export type BroadcastAudience = 'customers' | 'boutiques' | 'everyone';
export const BROADCAST_AUDIENCES: readonly BroadcastAudience[] = ['customers', 'boutiques', 'everyone'];
export const BROADCAST_LIMITS = { titleMin: 3, titleMax: 60, bodyMin: 5, bodyMax: 200 } as const;

/** GET /admin/broadcasts */
export type BroadcastView = {
  id: string;
  audience: BroadcastAudience;
  title: string;
  body: string;
  /** Accounts it went to. */
  reach: number;
  sentBy: string;
  sentAt: string;
};
