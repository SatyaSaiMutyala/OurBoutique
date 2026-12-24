import { useCallback, useEffect, useMemo, useState } from 'react';
import { countFilters, filterBoutiques, noFilters, type BoutiqueFilters } from '../data/boutiqueFilters';

/** Search, sort and filters of a boutique list. `style` (from a category tile) pre-selects that style. */
export function useBoutiqueFilters(style?: string) {
  const [filters, setFilters] = useState<BoutiqueFilters>(() => ({ ...noFilters, styles: style ? [style] : [] }));

  useEffect(() => {
    if (style) setFilters(prev => ({ ...prev, styles: [style] }));
  }, [style]);

  const update = useCallback((patch: Partial<BoutiqueFilters>) => setFilters(prev => ({ ...prev, ...patch })), []);
  /** Clears search + filters; keeps the chosen sort. */
  const clearAll = useCallback(() => setFilters(prev => ({ ...noFilters, sort: prev.sort })), []);

  return { filters, update, clearAll, results: useMemo(() => filterBoutiques(filters), [filters]), activeCount: countFilters(filters) };
}
