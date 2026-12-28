import { isProduction, isTest } from '../config/env.js';

type Level = 'info' | 'warn' | 'error';

/**
 * One log line. In production it is JSON (one object a line), so the server's log tool (pm2,
 * CloudWatch) can search by `event` or `requestId`; on a laptop it stays readable.
 */
export function logLine(level: Level, event: string, fields: Record<string, unknown> = {}) {
  if (isTest) return;
  const out = level === 'error' ? console.error : level === 'warn' ? console.warn : console.info;
  if (isProduction) out(JSON.stringify({ time: new Date().toISOString(), level, event, ...fields }));
  else out(`[${event}]`, ...Object.entries(fields).map(([k, v]) => `${k}=${typeof v === 'string' ? v : JSON.stringify(v)}`));
}

/** An error as plain fields (never the request body: it can hold OTPs or passwords). */
export function errorFields(err: unknown) {
  const e = err as { name?: string; message?: string; stack?: string; code?: unknown };
  return { name: e?.name, message: e?.message, code: e?.code, stack: isProduction ? e?.stack?.split('\n').slice(0, 8).join('\n') : e?.stack };
}
