import { useEffect, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { useSnackbar } from '../../components/feedback';
import { StartupStage } from '../startup/StartupGate';
import { applyBoutiques } from '../../data/boutiques';
import { applyDresses } from '../../data/shop';
import { BOUTIQUE_CATALOGUE_LIMIT, DRESS_CATALOGUE_LIMIT, useListBoutiquesQuery, useListDressesQuery } from '../api/api';

/** Opening another page re-checks the boutiques when the last answer is older than this. */
const STALE_MS = 60_000;
const UNREACHABLE = 'We couldn’t load the boutiques. Please try again in a moment.';
const SHOP_UNREACHABLE = 'We couldn’t load the dresses. Please try again in a moment.';

/**
 * Loads the boutiques customers can book and the shop's dresses before the first page shows (the page-shaped
 * shimmer meanwhile), then refreshes them only when another page opens after a while. No timers. If they
 * can't be loaded, a snackbar says so and the next page opened asks again.
 */
export function BoutiqueSync({ children }: { children: ReactNode }) {
  const { data, error, isLoading, fulfilledTimeStamp, refetch } = useListBoutiquesQuery({ limit: BOUTIQUE_CATALOGUE_LIMIT });
  const dresses = useListDressesQuery({ limit: DRESS_CATALOGUE_LIMIT });
  // The same for the dresses: never ones that may not be on sale (a failed first load = none).
  const dressAnswer = dresses.data ?? (dresses.error ? 'failed' : undefined);
  const [dressApplied, setDressApplied] = useState<typeof dressAnswer>(undefined);
  if (dressAnswer !== undefined && dressAnswer !== dressApplied) {
    applyDresses(dresses.data?.items ?? []);
    setDressApplied(dressAnswer);
  }
  const { pathname } = useLocation();
  const { showError } = useSnackbar();
  // A new answer goes into the catalogue before this render shows the pages. Never boutiques that
  // may not be live: when the first load fails the list stays empty until a later try works.
  const answer = data ?? (error ? 'failed' : undefined);
  const [applied, setApplied] = useState<typeof answer>(undefined);
  if (answer !== undefined && answer !== applied) {
    if (data) applyBoutiques(data.items, data.meta.total);
    else applyBoutiques([], 0);
    setApplied(answer);
  }

  useEffect(() => {
    if (error || (fulfilledTimeStamp && Date.now() - fulfilledTimeStamp > STALE_MS)) void refetch();
    if (dresses.error || (dresses.fulfilledTimeStamp && Date.now() - dresses.fulfilledTimeStamp > STALE_MS)) void dresses.refetch();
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

  const dressFailed = !!dresses.error && !error;
  useEffect(() => {
    if (!dressFailed) return;
    showError((dresses.error as { message?: string } | undefined)?.message || SHOP_UNREACHABLE);
    // Once per failure, not on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dressFailed]);

  return <StartupStage loading={isLoading || dresses.isLoading}>{children}</StartupStage>;
}
