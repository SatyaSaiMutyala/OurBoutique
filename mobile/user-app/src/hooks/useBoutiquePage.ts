import { useEffect, useMemo } from 'react';
import { useSnackbar } from '../components/feedback';
import { getBoutiqueGallery, setLiveGallery } from '../data/boutiqueGallery';
import { applyBoutique, boutiques, notifyBoutiquesChanged } from '../data/boutiques';
import { useGetBoutiqueQuery } from '../services/api/api';
import type { Boutique } from '../types/models';

/**
 * A boutique's page: shown at once from the boutique list, then completed by GET /boutiques/:id
 * (gallery, latest prices). A boutique that isn't live any more is "not found".
 */
export function useBoutiquePage(id: string) {
  const page = useGetBoutiqueQuery(id);
  const { showSnackbar } = useSnackbar();
  const status = (page.error as { status?: number } | undefined)?.status;
  const gone = status === 404;
  const boutique: Boutique | undefined = useMemo(() => {
    if (gone) return undefined;
    if (!page.data) return boutiques.find(b => b.id === id);
    setLiveGallery(page.data.id, page.data.gallery);
    return applyBoutique(page.data);
  }, [gone, id, page.data]);
  // The lists behind this page show its latest details too.
  useEffect(() => {
    if (page.data) notifyBoutiquesChanged();
  }, [page.data]);
  const photos = useMemo(() => (boutique ? getBoutiqueGallery(boutique.id) : []), [boutique]);

  // Other failures keep what the list showed; the snackbar says why the rest is missing.
  const failed = !!page.error && !gone;
  useEffect(() => {
    if (!failed) return;
    showSnackbar({ message: (page.error as { message?: string }).message || 'We couldn’t load this boutique. Please try again.', type: 'error' });
    // Once per failure.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [failed]);

  return { boutique, photos, loading: !boutique && page.isLoading };
}
