import { readFile } from 'node:fs/promises';
import type { PushSender } from './types.js';

/** Firebase errors that mean the token will never work again. */
const DEAD_TOKEN_CODES = new Set(['messaging/registration-token-not-registered', 'messaging/invalid-registration-token', 'messaging/invalid-argument']);

/** Firebase Cloud Messaging (Android + iOS through APNs). Loaded only when PUSH_DRIVER=fcm. */
export function fcmPush(serviceAccountPath: string): PushSender {
  let messaging: Promise<import('firebase-admin/messaging').Messaging> | undefined;
  const client = () =>
    (messaging ??= (async () => {
      const [{ initializeApp, cert, getApps }, { getMessaging }] = await Promise.all([import('firebase-admin/app'), import('firebase-admin/messaging')]);
      const credentials = JSON.parse(await readFile(serviceAccountPath, 'utf8'));
      const app = getApps()[0] ?? initializeApp({ credential: cert(credentials) });
      return getMessaging(app);
    })());

  return {
    name: 'fcm',
    async send(tokens, message) {
      if (tokens.length === 0) return { invalidTokens: [] };
      const m = await client();
      const invalidTokens: string[] = [];
      // FCM takes at most 500 tokens per call.
      for (let i = 0; i < tokens.length; i += 500) {
        const batch = tokens.slice(i, i + 500);
        const res = await m.sendEachForMulticast({
          tokens: batch,
          notification: { title: message.title, body: message.body },
          ...(message.data ? { data: message.data } : {}),
          android: { priority: 'high', notification: { sound: 'default' } },
          apns: { payload: { aps: { sound: 'default' } } },
        });
        res.responses.forEach((r, j) => {
          if (!r.success && r.error && DEAD_TOKEN_CODES.has(r.error.code)) invalidTokens.push(batch[j]!);
        });
      }
      return { invalidTokens };
    },
  };
}
