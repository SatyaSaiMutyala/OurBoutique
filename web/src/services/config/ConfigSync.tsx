import { useEffect, useLayoutEffect, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { useSnackbar } from '../../components/feedback';
import { StartupStage } from '../startup/StartupGate';
import type { AppConfig } from '../../contract';
import { useGetConfigQuery } from '../api/api';
import { applyConfig } from './liveConfig';

/** Opening another page re-checks the settings when the last answer is older than this. */
const STALE_MS = 30_000;
const UNREACHABLE = 'We can’t reach our servers right now. Please try again in a moment.';

/**
 * Loads the admin's settings and services before the first page shows (shimmer meanwhile), then
 * keeps them current: on returning to the tab, when the network comes back, and when another page
 * opens after a while. No timers. If the server can't be reached the built-in values stay and a
 * snackbar says so.
 */
export function ConfigSync({ children }: { children: ReactNode }) {
  // Coming back to the tab or the network returning re-checks the values.
  const { data, error, isLoading, fulfilledTimeStamp, refetch } = useGetConfigQuery(undefined, { refetchOnFocus: true, refetchOnReconnect: true });
  const { pathname } = useLocation();
  const { showError } = useSnackbar();

  // The pages open only once the first answer is applied (the maps key, prices, texts), never a moment before.
  const [firstApplied, setFirstApplied] = useState<AppConfig | undefined>(undefined);
  useLayoutEffect(() => {
    if (!data) return;
    applyConfig(data);
    setFirstApplied(prev => prev ?? data);
  }, [data]);

  useEffect(() => {
    if (fulfilledTimeStamp && Date.now() - fulfilledTimeStamp > STALE_MS) void refetch();
    // Only when the page changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const failed = !!error;
  useEffect(() => {
    if (!failed) return;
    showError((error as { message?: string } | undefined)?.message || UNREACHABLE);
    // Once per failure, not on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [failed]);

  return <StartupStage loading={isLoading || (!!data && !firstApplied)}>{children}</StartupStage>;
}
