import type { PushMessage, PushSender } from './types.js';

/** The last pushes the log driver "sent" (tests read it; nothing leaves the machine). */
export const pushLog: Array<{ tokens: string[]; message: PushMessage }> = [];

/** Development: prints the push instead of sending it. */
export function logPush(quiet: boolean): PushSender {
  return {
    name: 'log',
    async send(tokens, message) {
      pushLog.push({ tokens, message });
      if (pushLog.length > 100) pushLog.shift();
      if (!quiet) console.info(`[push] → ${tokens.length} device(s): ${message.title} — ${message.body}`, message.data ?? '');
      return { invalidTokens: [] };
    },
  };
}
