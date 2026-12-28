import { useCallback, useEffect, useMemo, useState } from 'react';
import { useBoutiqueCatalogue } from '../data/boutiques';
import { countFilters, filterBoutiques, noFilters, type BoutiqueFilters } from '../data/boutiqueFilters';

/** Search, sort and filters of a boutique list. `style` (from a category tile) pre-selects that style. */
export function useBoutiqueFilters(style?: string) {
  const [filters, setFilters] = useState<BoutiqueFilters>(() => ({ ...noFilters, styles: style ? [style] : [] }));

  useEffect(() => {
    if (style) setFilters(prev => ({ ...prev, styles: [style] }));
  }, [style]);

  const catalogue = useBoutiqueCatalogue();
  const update = useCallback((patch: Partial<BoutiqueFilters>) => setFilters(prev => ({ ...prev, ...patch })), []);
  /** Clears search + filters; keeps the chosen sort. */
  const clearAll = useCallback(() => setFilters(prev => ({ ...noFilters, sort: prev.sort })), []);

  // filterBoutiques reads the live catalogue, so a new catalogue re-filters too.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const results = useMemo(() => filterBoutiques(filters), [filters, catalogue]);
  return { filters, update, clearAll, results, activeCount: countFilters(filters) };
}
