import { useEffect, useState, type ReactNode } from 'react';
import { useDispatch } from 'react-redux';
import { useLocation } from 'react-router-dom';
import { useSnackbar } from '../../components/feedback';
import { StartupStage } from '../startup/StartupGate';
import { forgetAccountData } from '../../store/account';
import { useStore } from '../../store/context';
import { useGetAddressesQuery, useGetProfileQuery, useGetSavedBoutiquesQuery, useListMyDressOrdersQuery, useListMyOrdersQuery, useUnreadNotificationsQuery } from '../api/api';
import { setSessionEndHandler } from '../api/baseQuery';
import { useLiveUpdates } from '../live/useLiveUpdates';

/** Opening another page asks for her orders again when they are older than this (the boutique may have moved one). */
const ORDERS_FRESH_MS = 30_000;

/**
 * After login (or opening the site while logged in) loads the customer's profile, addresses, saved
 * boutiques, tailoring orders and dress orders once — shimmer meanwhile — then keeps them until she changes them
 * (orders are also asked again when she comes back to the tab or opens an order page, and the moment the
 * server says one moved — live updates over a WebSocket). No polling.
 * This is the only subscriber: pages read the cached data (store/account.ts) without calling again.
 * A login that can't be used any more (blocked, logged out everywhere) signs her out with the reason.
 */
export function AccountSync({ children }: { children: ReactNode }) {
  const { state, dispatch } = useStore();
  const apiDispatch = useDispatch();
  const { showError } = useSnackbar();
  const skip = !state.signedIn;
  const profile = useGetProfileQuery(undefined, { skip });
  const addresses = useGetAddressesQuery(undefined, { skip });
  const saved = useGetSavedBoutiquesQuery(undefined, { skip });
  // Orders also come back when she returns to the tab, or opens another page after a while.
  const orders = useListMyOrdersQuery(undefined, { skip, refetchOnFocus: true });
  const dressOrders = useListMyDressOrdersQuery(undefined, { skip, refetchOnFocus: true });
  // The bell's unread count — same rhythm as orders; never holds the page back.
  const unread = useUnreadNotificationsQuery(undefined, { skip, refetchOnFocus: true });
  // …and kept current while she is here: the server says what changed over a WebSocket.
  useLiveUpdates(!skip);

  useEffect(() => {
    setSessionEndHandler(message => {
      dispatch({ type: 'signOut' });
      forgetAccountData().forEach(a => apiDispatch(a));
      showError(message);
    });
    return () => setSessionEndHandler(() => undefined);
  }, [apiDispatch, dispatch, showError]);

  // Couldn't load (e.g. no connection): asked again when she opens another page — never on a timer.
  const { pathname } = useLocation();
  useEffect(() => {
    if (skip) return;
    for (const q of [profile, addresses, saved, orders, dressOrders]) if (q.isError) void q.refetch();
    if (unread.isError) void unread.refetch();
    for (const q of [orders, dressOrders, unread]) if (q.isSuccess && Date.now() - (q.fulfilledTimeStamp ?? 0) > ORDERS_FRESH_MS) void q.refetch();
    // Only when the page changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // One snackbar when the account can't be loaded (the session-end handler covers an ended login).
  const failure = [profile.error, addresses.error, saved.error, orders.error, dressOrders.error].find(e => e && (e as { code?: string }).code !== 'session_expired' && (e as { code?: string }).code !== 'account_blocked') as
    | { message?: string }
    | undefined;
  const failed = !!failure;
  useEffect(() => {
    if (failed) showError(failure?.message ?? 'We couldn’t load your account. Please try again.');
    // Once per failure, not on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [failed]);

  // Shimmer only for the first load after login. Afterwards the pages stay: a failed load is not
  // retried in a loop (each page that needs the data asks once more when it opens).
  const loading = profile.isLoading || addresses.isLoading || saved.isLoading || orders.isLoading || dressOrders.isLoading;
  const [ready, setReady] = useState(false);
  if (skip && ready) setReady(false);
  if (!skip && !loading && !ready) setReady(true);
  return <StartupStage loading={!skip && !ready}>{children}</StartupStage>;
}
