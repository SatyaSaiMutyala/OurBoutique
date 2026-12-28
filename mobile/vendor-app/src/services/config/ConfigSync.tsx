import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { useDispatch } from 'react-redux';
import { useSnackbar } from '../../components/feedback';
import { api, useGetConfigQuery, useLazyGetMeQuery } from '../api/api';
import { loadSession } from '../api/session';
import { applyConfig } from './liveConfig';

const UNREACHABLE = 'We can’t reach our servers right now. Please try again in a moment.';

type Refresh = { refreshing: boolean; refresh: () => Promise<void> };
const RefreshContext = createContext<Refresh>({ refreshing: false, refresh: async () => undefined });

/** Pull-to-refresh: loads the admin's latest settings and services, and the partner's boutique, orders and wallet, again. */
export const useAppRefresh = () => useContext(RefreshContext);

/**
 * Loads the admin's settings and services while the splash shows, and again when the app returns
 * to the foreground or the partner pulls to refresh. No timers. If the server can't be reached
 * the built-in values stay and a snackbar says so.
 */
export function ConfigSync({ children }: { children: ReactNode }) {
  // Coming back to the foreground re-checks the values (the boutique is not re-loaded then).
  const { data, error, isFetching, refetch } = useGetConfigQuery(undefined, { refetchOnFocus: true });
  const [reloadMe] = useLazyGetMeQuery();
  const { showSnackbar } = useSnackbar();
  const dispatch = useDispatch();

  useEffect(() => {
    if (data) applyConfig(data);
  }, [data]);

  const failed = !!error;
  useEffect(() => {
    if (!failed) return;
    showSnackbar({ message: (error as { message?: string } | undefined)?.message || UNREACHABLE, type: 'error' });
    // Once per failure, not on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [failed]);

  const refresh = useCallback(async () => {
    // The boutique's orders reload only while they are loaded (logged in and approved).
    dispatch(api.util.invalidateTags(['Orders', 'Wallet', 'Dresses', 'DressOrders']));
    await Promise.all([refetch(), loadSession() ? reloadMe() : undefined]);
  }, [dispatch, refetch, reloadMe]);
  const value = useMemo(() => ({ refreshing: isFetching, refresh }), [isFetching, refresh]);

  return <RefreshContext.Provider value={value}>{children}</RefreshContext.Provider>;
}
