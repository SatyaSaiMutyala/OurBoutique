import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { useDispatch } from 'react-redux';
import { useSnackbar } from '../../components/feedback';
import { api, BOUTIQUE_CATALOGUE_LIMIT, DRESS_CATALOGUE_LIMIT, useGetConfigQuery, useLazyListBoutiquesQuery, useLazyListDressesQuery } from '../api/api';
import { applyConfig } from './liveConfig';

const UNREACHABLE = 'We can’t reach our servers right now. Please try again in a moment.';

type Refresh = { refreshing: boolean; refresh: () => Promise<void> };
const RefreshContext = createContext<Refresh>({ refreshing: false, refresh: async () => undefined });

/** Pull-to-refresh: loads the admin's latest settings, services and boutiques again (and her orders, when logged in). */
export const useAppRefresh = () => useContext(RefreshContext);

/**
 * Loads the admin's settings and services while the splash shows, and again when the app returns
 * to the foreground or the customer pulls to refresh. No timers. If the server can't be reached
 * the built-in values stay and a snackbar says so.
 */
export function ConfigSync({ children }: { children: ReactNode }) {
  // Coming back to the foreground re-checks the values (account data is not re-loaded then).
  const { data, error, isFetching, refetch } = useGetConfigQuery(undefined, { refetchOnFocus: true });
  const [reloadBoutiques] = useLazyListBoutiquesQuery();
  const [reloadDresses] = useLazyListDressesQuery();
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
    // Her orders reload only while they are loaded (logged in); nothing is called otherwise.
    dispatch(api.util.invalidateTags(['Orders', 'DressOrders']));
    // Same arguments as BoutiqueSync, so its catalogues update too.
    await Promise.all([refetch(), reloadBoutiques({ limit: BOUTIQUE_CATALOGUE_LIMIT }), reloadDresses({ limit: DRESS_CATALOGUE_LIMIT })]);
  }, [dispatch, refetch, reloadBoutiques, reloadDresses]);
  const value = useMemo(() => ({ refreshing: isFetching, refresh }), [isFetching, refresh]);

  return <RefreshContext.Provider value={value}>{children}</RefreshContext.Provider>;
}
