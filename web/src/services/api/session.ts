/**
 * The customer’s login tokens, kept in this browser (localStorage) so a page reload stays signed in.
 * The access token lasts 15 minutes; the refresh token renews it (and rotates) for up to 30 days of use.
 */
const KEY = 'msb-web-session';

export type Session = { accessToken: string; refreshToken: string };

export function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(KEY);
    const s = raw ? (JSON.parse(raw) as Partial<Session>) : null;
    return s?.accessToken && s.refreshToken ? { accessToken: s.accessToken, refreshToken: s.refreshToken } : null;
  } catch {
    return null;
  }
}

export function saveSession(s: Session) {
  localStorage.setItem(KEY, JSON.stringify(s));
}

export function clearSession() {
  localStorage.removeItem(KEY);
}
