import { createListenerMiddleware, isFulfilled, isRejectedWithValue } from '@reduxjs/toolkit';
import { api } from '../api';
import type { ApiFailure, ApiMeta } from '../api/baseQuery';
import { notify, type Severity } from './slices/ui';

/**
 * Turns API results into the bottom-centre snackbar, so every page behaves the same:
 *  • a change that worked → the server's message (green, or blue when something was turned off / removed)
 *  • anything that failed → the server's friendly message in red (amber when it only needs a fix in the form)
 * Login errors are shown on the login form instead; an ended session is handled by the session handler.
 */
export const apiFeedback = createListenerMiddleware();

type ApiAction = {
  meta?: { arg?: { endpointName?: string; type?: string; originalArgs?: unknown }; baseQueryMeta?: ApiMeta };
};

// Marking a notification read is a tap on the bell, not a change worth a snackbar.
const QUIET = new Set(['login', 'logout', 'me', 'readNotification', 'uploadPhoto']);
/** A photo upload says nothing when it works (saving the form does), but says why when it fails. */
const QUIET_ERRORS = new Set(['login', 'logout', 'me', 'readNotification']);

/** Blue for "done, but something was switched off or taken away". */
function severityOf(endpoint: string, args: unknown, message: string): Severity {
  // A refund Razorpay refused comes back as "didn’t go through": the admin has to act on it.
  if (/didn’t go through/.test(message)) return 'warning';
  if (/^(delete|remove)/.test(endpoint)) return 'info';
  if (endpoint === 'refundPayment' || endpoint === 'retryRefund') return 'info';
  const a = (args ?? {}) as { active?: boolean; status?: string };
  if ((endpoint === 'updateService' || endpoint === 'updateAdmin') && a.active === false) return 'info';
  if (endpoint === 'updateCustomer' && a.status === 'blocked') return 'info';
  const b = (args ?? {}) as { action?: string; online?: boolean };
  if (endpoint === 'setBoutiqueStatus' && (b.action === 'reject' || b.action === 'block')) return 'info';
  if (endpoint === 'updateBoutique' && b.online === false) return 'info';
  if (endpoint === 'setBoutiqueDeposit' && (b.action === 'waived' || b.action === 'refunded')) return 'info';
  if (endpoint === 'orderAction' && (b.action === 'reject' || b.action === 'cancel')) return 'info';
  if (endpoint === 'updateAgent' && a.active === false) return 'info';
  // Money back in the wallet, or taken off it: done, but not a green "paid".
  if (endpoint === 'rejectWithdrawal') return 'info';
  if (endpoint === 'setDressApproval' && b.action === 'reject') return 'info';
  if (endpoint === 'updateDress' && b.online === undefined && (args as { live?: boolean } | undefined)?.live === false) return 'info';
  if (endpoint === 'dressOrderAction' && b.action === 'cancel') return 'info';
  if (endpoint === 'adjustWallet' && Number((args as { amount?: number } | undefined)?.amount) < 0) return 'info';
  if (endpoint === 'updateCoupon' && a.active === false) return 'info';
  if (endpoint === 'setReviewHidden' && (args as { hidden?: boolean } | undefined)?.hidden) return 'info';
  if (endpoint === 'adjustRewards' && Number((args as { amount?: number } | undefined)?.amount) < 0) return 'info';
  return 'success';
}

apiFeedback.startListening({
  predicate: action => isFulfilled(action) && action.type.startsWith(`${api.reducerPath}/`),
  effect: (action, { dispatch }) => {
    const { arg, baseQueryMeta } = (action as ApiAction).meta ?? {};
    const endpoint = arg?.endpointName ?? '';
    if (arg?.type !== 'mutation' || QUIET.has(endpoint) || !baseQueryMeta?.message) return;
    dispatch(notify({ message: baseQueryMeta.message, severity: severityOf(endpoint, arg.originalArgs, baseQueryMeta.message) }));
  },
});

apiFeedback.startListening({
  predicate: action => isRejectedWithValue(action) && action.type.startsWith(`${api.reducerPath}/`),
  effect: (action, { dispatch }) => {
    const endpoint = (action as ApiAction).meta?.arg?.endpointName ?? '';
    const err = (action as unknown as { payload: ApiFailure }).payload;
    if (QUIET_ERRORS.has(endpoint) || err.code === 'session_expired' || err.code === 'admin_inactive') return;
    dispatch(notify({ message: err.message, severity: err.status === 422 ? 'warning' : 'error' }));
  },
});
