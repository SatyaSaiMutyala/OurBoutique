import { useMemo } from 'react';
import { applyList, type ListConfig } from '../utils/list';
import { useListParams } from './useListParams';

/**
 * A searchable, filterable, paginated list driven by URL params.
 * Static phase: filters the in-memory rows. Backend phase: the same params go to the list API.
 */
export function useList<T>(rows: T[], cfg: ListConfig<T>, filterNames: string[] = []) {
  const list = useListParams(filterNames);
  // cfg is a static object per page; rows/params drive the result.
  const result = useMemo(() => applyList(rows, list.params, cfg), [rows, list.params]); // eslint-disable-line react-hooks/exhaustive-deps
  return { ...list, ...result };
}
