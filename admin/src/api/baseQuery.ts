import type { BaseQueryFn, FetchArgs } from '@reduxjs/toolkit/query';
import { clearSession, loadSession, saveSession } from './session';

/** The API server. Set VITE_API_BASE_URL in admin/.env (e.g. https://api.mystyleboutique.in/api). */
export const API_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') || 'http://localhost:5000/api';

/** What every failed call gives the page: always a sentence an admin can read. */
export type ApiFailure = { status: number; message: string; code?: string; fields?: Record<string, string> };

/** Extra info on a successful call: the server's friendly message for the snackbar. */
export type ApiMeta = { message?: string };

const TIMEOUT_MS = 15000;
const OFFLINE = 'No internet connection. Check it and try again.';
const UNREACHABLE = 'We can’t reach our servers right now. Please try again in a moment.';
const SLOW = 'That took too long. Please try again.';

/** Called when the session can't be renewed (logged out elsewhere, turned off, 30 days unused). */
let onSessionEnd: (message: string) => void = () => undefined;
export const setSessionEndHandler = (fn: (message: string) => void) => {
  onSessionEnd = fn;
};

async function call(path: string, init: RequestInit, token?: string) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const headers = new Headers(init.headers);
    // A photo upload (FormData) sets its own multipart content type.
    if (init.body !== undefined && !(init.body instanceof FormData)) headers.set('content-type', 'application/json');
    if (token) headers.set('authorization', `Bearer ${token}`);
    const res = await fetch(`${API_URL}${path}`, { ...init, headers, signal: ctrl.signal });
    const body = res.status === 204 ? null : await res.json().catch(() => null);
    return { res, body: body as { data?: unknown; message?: string; code?: string; fields?: Record<string, string>; meta?: unknown } | null };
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
 * Every admin API call: adds the login token, renews it once when it has expired, and turns any
 * failure into { status, message } with the server's friendly message. Lists keep their `meta`.
 */
export const apiBaseQuery: BaseQueryFn<Req, unknown, ApiFailure, object, ApiMeta> = async args => {
  const { url, method = 'GET', body, params } = typeof args === 'string' ? { url: args } : args;
  const qs = params ? new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== '').map(([k, v]) => [k, String(v)])).toString() : '';
  const path = qs ? `${url}?${qs}` : url;
  const init: RequestInit = { method, body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body) };
  const isAuthCall = url.startsWith('/auth/admin/login') || url.startsWith('/auth/refresh');

  try {
    let { res, body: out } = await call(path, init, loadSession()?.accessToken);
    if (res.status === 401 && !isAuthCall && loadSession()) {
      const token = await refreshToken();
      if (token) ({ res, body: out } = await call(path, init, token));
      else {
        onSessionEnd('Your session has ended. Please log in again.');
        return { error: { status: 401, message: 'Your session has ended. Please log in again.', code: 'session_expired' } };
      }
    }
    if (!res.ok) {
      const message = out?.message || (res.status >= 500 ? UNREACHABLE : 'Something went wrong. Please try again.');
      if (res.status === 403 && out?.code === 'admin_inactive') onSessionEnd(message);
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
