import { useMemo } from 'react';
import { applyBoutiqueDetail, boutiques } from '../../../data/boutiques';
import { useGetBoutiqueQuery } from '../../../services/api/api';
import type { Boutique } from '../../../types/models';

/**
 * A boutique's page: shown at once from the boutique list, then completed by GET /boutiques/:id
 * (gallery, latest prices). A boutique that isn't live any more is "not found".
 */
export function useBoutiquePage(id: string | undefined): { boutique?: Boutique; loading: boolean } {
  const page = useGetBoutiqueQuery(id ?? '', { skip: !id });
  const gone = (page.error as { status?: number } | undefined)?.status === 404;
  const boutique = useMemo(() => {
    if (!id || gone) return undefined;
    return page.data ? applyBoutiqueDetail(page.data) : boutiques.find(b => b.id === id);
  }, [gone, id, page.data]);
  return { boutique, loading: !boutique && page.isLoading };
}
