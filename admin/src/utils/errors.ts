/**
 * Turns any failure into a short message an admin understands, for the snackbar.
 * Used by every API call once the backend is connected: the server's own `message`
 * wins when it sends one; otherwise the status decides. Never shows codes or stack traces.
 */
export type ApiError = { status?: number; message?: string; name?: string };

const BY_STATUS: Record<number, string> = {
  400: 'Some details are not right. Please check and try again.',
  401: 'You were logged out. Please log in again.',
  403: 'Your role can’t do this. Ask a Super admin.',
  404: 'This was not found. It may have been deleted.',
  409: 'Someone changed this just now. Refresh and try again.',
  413: 'The file is too big. Please choose a smaller photo.',
  422: 'Some details are not right. Please check and try again.',
  429: 'Too many tries. Please wait a minute and try again.',
};

export function friendlyError(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  const e = (err ?? {}) as ApiError;
  if (e.name === 'AbortError') return 'That took too long. Please try again.';
  if (e.name === 'TypeError' || (typeof navigator !== 'undefined' && navigator.onLine === false)) return 'No internet connection. Check it and try again.';
  if (e.message && e.status && e.status < 500) return e.message;
  if (e.status && BY_STATUS[e.status]) return BY_STATUS[e.status]!;
  if (e.status && e.status >= 500) return 'Our server is having trouble. Please try again in a minute.';
  return fallback;
}
