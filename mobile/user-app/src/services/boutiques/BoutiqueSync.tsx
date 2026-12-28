import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSnackbar } from '../../components/feedback';
import { applyBoutiques, notifyBoutiquesChanged } from '../../data/boutiques';
import { applyDresses } from '../../data/shop';
import { BOUTIQUE_CATALOGUE_LIMIT, DRESS_CATALOGUE_LIMIT, useListBoutiquesQuery, useListDressesQuery } from '../api/api';
import { colors } from '../../theme';

const UNREACHABLE = 'We couldn’t load the boutiques. Please pull down to try again.';
const SHOP_UNREACHABLE = 'We couldn’t load the dresses. Please pull down to try again.';
const CATALOGUE_ARGS = { limit: BOUTIQUE_CATALOGUE_LIMIT };
const SHOP_ARGS = { limit: DRESS_CATALOGUE_LIMIT };

/**
 * Loads the boutiques customers can book and the shop's dresses while the splash shows, and again when the app returns to
 * the foreground or the customer pulls to refresh (ConfigSync). No timers. If they can't be loaded a
 * snackbar says so; boutiques that may not be live are never shown.
 */
export function BoutiqueSync({ children }: { children: ReactNode }) {
  const { data, error, isLoading } = useListBoutiquesQuery(CATALOGUE_ARGS, { refetchOnFocus: true });
  const { showSnackbar } = useSnackbar();

  // A new answer goes into the catalogue before this render shows the screens.
  const answer = data ?? (error ? 'failed' : undefined);
  const [applied, setApplied] = useState<typeof answer>(undefined);
  if (answer !== undefined && answer !== applied) {
    applyBoutiques(data?.items ?? []);
    setApplied(answer);
  }

  // The dresses the same way: never ones that may not be on sale (a failed first load = none).
  const dresses = useListDressesQuery(SHOP_ARGS, { refetchOnFocus: true });
  const dressAnswer = dresses.data ?? (dresses.error ? 'failed' : undefined);
  const [dressApplied, setDressApplied] = useState<typeof dressAnswer>(undefined);
  if (dressAnswer !== undefined && dressAnswer !== dressApplied) {
    applyDresses(dresses.data?.items ?? []);
    setDressApplied(dressAnswer);
  }

  // Screens already showing boutiques or dresses (Home, lists) re-render with the new catalogue.
  useEffect(() => {
    if (applied !== undefined || dressApplied !== undefined) notifyBoutiquesChanged();
  }, [applied, dressApplied]);

  const failed = !!error;
  useEffect(() => {
    if (!failed) return;
    showSnackbar({ message: (error as { message?: string } | undefined)?.message || UNREACHABLE, type: 'error' });
    // Once per failure, not on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [failed]);

  const dressFailed = !!dresses.error && !error;
  useEffect(() => {
    if (!dressFailed) return;
    showSnackbar({ message: (dresses.error as { message?: string } | undefined)?.message || SHOP_UNREACHABLE, type: 'error' });
    // Once per failure, not on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dressFailed]);

  if (isLoading || dresses.isLoading) return <View style={styles.blank} />;
  return children;
}

const styles = StyleSheet.create({ blank: { flex: 1, backgroundColor: colors.background } });
