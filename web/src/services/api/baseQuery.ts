import type { BaseQueryFn, FetchArgs } from '@reduxjs/toolkit/query';
import { env } from '../../config/env';
import { clearSession, loadSession, saveSession } from './session';

export const API_URL = env.apiBaseUrl.replace(/\/$/, '');

/** What every failed call gives the page: always a sentence the customer can read. */
export type ApiFailure = { status: number; message: string; code?: string; fields?: Record<string, string> };

/** Extra info on a successful call: the server's friendly message for the snackbar. */
export type ApiMeta = { message?: string };

const TIMEOUT_MS = 15000;
const OFFLINE = 'No internet connection. Check it and try again.';
const UNREACHABLE = 'We can’t reach our servers right now. Please try again in a moment.';
const SLOW = 'That took too long. Please try again.';
export const SESSION_ENDED = 'Your session has ended. Please log in again.';

/** Called when the login can't be used any more (logged out elsewhere, blocked, 30 days unused). */
let onSessionEnd: (message: string) => void = () => undefined;
export const setSessionEndHandler = (fn: (message: string) => void) => {
  onSessionEnd = fn;
};

type Body = { data?: unknown; message?: string; code?: string; fields?: Record<string, string>; meta?: unknown } | null;

async function call(path: string, init: RequestInit, token?: string) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const headers = new Headers(init.headers);
    // A photo upload (FormData) sets its own multipart content type.
    if (typeof init.body === 'string') headers.set('content-type', 'application/json');
    if (token) headers.set('authorization', `Bearer ${token}`);
    const res = await fetch(`${API_URL}${path}`, { ...init, headers, signal: ctrl.signal });
    const body = res.status === 204 ? null : await res.json().catch(() => null);
    return { res, body: body as Body };
  } finally {
    clearTimeout(timer);
  }
}

/** One refresh at a time: several calls that hit an expired token wait for the same new one. */
let refreshing: Promise<string | null> | null = null;
export function refreshToken(): Promise<string | null> {
  refreshing ??= (async () => {
    const s = loadSession();
    if (!s) return null;
    try {
      const { res, body } = await call('/auth/refresh', { method: 'POST', body: JSON.stringify({ refreshToken: s.refreshToken }) });
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) clearSession();
        return null;
      }
      const t = body?.data as { accessToken: string; refreshToken: string };
      saveSession({ accessToken: t.accessToken, refreshToken: t.refreshToken });
      return t.accessToken;
    } catch {
      return null;
    }
  })().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

export type Req = string | (FetchArgs & { body?: unknown });

/**
 * Every website API call: adds the login token, renews it once when it has expired, and turns any
 * failure into { status, message } with the server's friendly message. Lists keep their `meta`.
 */
export const apiBaseQuery: BaseQueryFn<Req, unknown, ApiFailure, object, ApiMeta> = async args => {
  const { url, method = 'GET', body, params } = typeof args === 'string' ? { url: args } : args;
  const qs = params ? new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== '').map(([k, v]) => [k, String(v)])).toString() : '';
  const path = qs ? `${url}?${qs}` : url;
  const init: RequestInit = { method, body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body) };
  const isAuthCall = url.startsWith('/auth/');

  try {
    let { res, body: out } = await call(path, init, loadSession()?.accessToken);
    if (res.status === 401 && !isAuthCall && loadSession()) {
      const token = await refreshToken();
      if (token) ({ res, body: out } = await call(path, init, token));
      else {
        clearSession();
        onSessionEnd(SESSION_ENDED);
        return { error: { status: 401, message: SESSION_ENDED, code: 'session_expired' } };
      }
    }
    if (!res.ok) {
      const message = out?.message || (res.status >= 500 ? UNREACHABLE : 'Something went wrong. Please try again.');
      // Blocked by the team: signed out here too (the server has ended the session).
      if (res.status === 403 && out?.code === 'account_blocked' && !isAuthCall) {
        clearSession();
        onSessionEnd(message);
      }
      return { error: { status: res.status, message, code: out?.code, fields: out?.fields } };
    }
    const data = out && 'meta' in out && out.meta ? { items: out.data, meta: out.meta } : out?.data;
    return { data, meta: { message: out?.message } };
  } catch (err) {
    const aborted = err instanceof DOMException && err.name === 'AbortError';
    const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
    return { error: { status: 0, message: aborted ? SLOW : offline ? OFFLINE : UNREACHABLE, code: 'network' } };
  }
};

/** The friendliest sentence for a failed call: the first field message when the form was wrong. */
export function failureMessage(err: unknown): string {
  const e = err as Partial<ApiFailure> | undefined;
  const field = e?.fields ? Object.values(e.fields)[0] : undefined;
  return field ?? e?.message ?? UNREACHABLE;
}
