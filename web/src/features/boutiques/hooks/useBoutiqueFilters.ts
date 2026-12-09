import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  DELIVERY_FILTERS,
  MORE_STYLE_FILTERS,
  PRICE_RANGE,
  RATING_FILTERS,
  SORT_OPTIONS,
  STYLE_FILTERS,
  VISIT_FILTERS,
  type DeliveryId,
  type SortId,
  type VisitId,
} from '../../../data/boutiqueFilters';
import { boutiques } from '../../../data/boutiques';
import type { Boutique } from '../../../types/models';

export type BoutiqueFilters = {
  query: string;
  sort: SortId;
  /** Style category ids. */
  styles: string[];
  delivery: DeliveryId[];
  ratings: number[];
  visits: VisitId[];
  maxPrice: number;
};

/**
 * URL keys: `q`, `sort=top|nearest`, `style=<categoryId>` (repeatable), `fastrack=1`, `standard=1`,
 * `rating=4.5|4` (repeatable), `visit=today|tomorrow` (repeatable), `max=<₹>`.
 */
const STYLE_IDS = [...STYLE_FILTERS, ...MORE_STYLE_FILTERS].map(s => s.id);

function parse(params: URLSearchParams): BoutiqueFilters {
  const sort = SORT_OPTIONS.find(o => o.id === params.get('sort'))?.id ?? 'recommended';
  const max = Number(params.get('max'));
  return {
    query: params.get('q') ?? '',
    sort,
    styles: STYLE_IDS.filter(id => params.getAll('style').includes(id)),
    delivery: DELIVERY_FILTERS.map(d => d.id).filter(id => params.get(id) === '1'),
    ratings: RATING_FILTERS.map(r => r.value).filter(v => params.getAll('rating').map(Number).includes(v)),
    visits: VISIT_FILTERS.map(v => v.id).filter(id => params.getAll('visit').includes(id)),
    maxPrice:
      Number.isFinite(max) && max >= PRICE_RANGE.min && max <= PRICE_RANGE.max ? max : PRICE_RANGE.initial,
  };
}

function toParams(f: BoutiqueFilters): URLSearchParams {
  const p = new URLSearchParams();
  if (f.query) p.set('q', f.query);
  if (f.sort !== 'recommended') p.set('sort', f.sort);
  f.styles.forEach(s => p.append('style', s));
  f.delivery.forEach(d => p.set(d, '1'));
  f.ratings.forEach(r => p.append('rating', String(r)));
  f.visits.forEach(v => p.append('visit', v));
  if (f.maxPrice !== PRICE_RANGE.initial) p.set('max', String(f.maxPrice));
  return p;
}

function matches(b: Boutique, f: BoutiqueFilters): boolean {
  const q = f.query.trim().toLowerCase();
  if (q && ![b.name, b.area, ...b.tags].some(text => text.toLowerCase().includes(q))) return false;
  if (f.styles.length && !f.styles.some(s => b.categories.includes(s))) return false;
  // Every boutique offers standard delivery — only "Fastrack without Standard" narrows the list.
  if (f.delivery.includes('fastrack') && !f.delivery.includes('standard') && !b.fastrack) return false;
  if (f.ratings.length && b.rating < Math.min(...f.ratings)) return false;
  // Every boutique visits tomorrow — only "Today without Tomorrow" narrows the list.
  if (f.visits.includes('today') && !f.visits.includes('tomorrow') && !b.homeVisitToday) return false;
  return b.priceFrom <= f.maxPrice;
}

const SORTERS: Record<SortId, ((a: Boutique, b: Boutique) => number) | null> = {
  recommended: null,
  top: (a, b) => b.rating - a.rating,
  nearest: (a, b) => a.distanceKm - b.distanceKm,
};

/** Number of ticked filters (+1 when the price slider moved) — the "Filters (n)" badge. */
const countActive = (f: BoutiqueFilters) =>
  f.styles.length + f.delivery.length + f.ratings.length + f.visits.length + (f.maxPrice !== PRICE_RANGE.initial ? 1 : 0);

/** Adds `value` to the list, or removes it when present. */
export const toggleIn = <T>(list: readonly T[], value: T): T[] =>
  list.includes(value) ? list.filter(v => v !== value) : [...list, value];

/** Boutiques list state — lives in the URL (replace) so filters survive reloads and are shareable. */
export function useBoutiqueFilters() {
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => parse(params), [params]);

  const update = useCallback(
    (patch: Partial<BoutiqueFilters>) => setParams(prev => toParams({ ...parse(prev), ...patch }), { replace: true }),
    [setParams],
  );

  /** Clears search + filters; keeps the chosen sort. */
  const clearAll = useCallback(
    () => setParams(prev => toParams({ ...parse(new URLSearchParams()), sort: parse(prev).sort }), { replace: true }),
    [setParams],
  );

  const results = useMemo(() => {
    const list = boutiques.filter(b => matches(b, filters));
    const sorter = SORTERS[filters.sort];
    return sorter ? [...list].sort(sorter) : list;
  }, [filters]);

  const activeCount = countActive(filters);

  return {
    filters,
    results,
    activeCount,
    /** Any filter or search narrowing the list. */
    isFiltered: activeCount > 0 || filters.query.trim() !== '',
    update,
    clearAll,
  };
}
