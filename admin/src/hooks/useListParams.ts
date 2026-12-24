import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { DEFAULT_LIMIT, LIMIT_OPTIONS, type ListParams } from '../utils/list';

const RESERVED = new Set(['search', 'from', 'to', 'page', 'limit', 'tab']);

/**
 * List params live in the page URL (?search=&status=&from=&to=&page=&limit=), so a filtered list can
 * be bookmarked or shared, and the same params go to the API later.
 * `filterNames` are the extra filters this list supports.
 */
export function useListParams(filterNames: string[] = []) {
  const [sp, setSp] = useSearchParams();
  const filterKey = filterNames.join(',');

  const params = useMemo<ListParams>(() => {
    const limit = Number(sp.get('limit'));
    const page = Number(sp.get('page'));
    return {
      search: sp.get('search') ?? '',
      filters: Object.fromEntries((filterKey ? filterKey.split(',') : []).map(n => [n, sp.get(n) ?? ''])),
      from: sp.get('from') ?? '',
      to: sp.get('to') ?? '',
      page: Number.isInteger(page) && page > 0 ? page : 1,
      limit: LIMIT_OPTIONS.includes(limit) ? limit : DEFAULT_LIMIT,
    };
  }, [sp, filterKey]);

  /** Sets params; anything but `page` itself sends the list back to page 1. Empty values are removed. */
  const set = useCallback(
    (patch: Record<string, string | number | undefined>) => {
      setSp(
        prev => {
          const next = new URLSearchParams(prev);
          for (const [k, v] of Object.entries(patch)) {
            if (v === undefined || v === '' || (k === 'page' && v === 1) || (k === 'limit' && v === DEFAULT_LIMIT)) next.delete(k);
            else next.set(k, String(v));
          }
          if (!('page' in patch)) next.delete('page');
          return next;
        },
        { replace: true },
      );
    },
    [setSp],
  );

  const clear = useCallback(() => {
    setSp(
      prev => {
        const next = new URLSearchParams();
        for (const [k, v] of prev) if (k === 'tab') next.set(k, v);
        return next;
      },
      { replace: true },
    );
  }, [setSp]);

  const active = !!(params.search || params.from || params.to || Object.values(params.filters).some(Boolean));

  return { params, set, clear, active, isReserved: (k: string) => RESERVED.has(k) };
}
