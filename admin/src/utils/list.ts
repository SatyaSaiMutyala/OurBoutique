/**
 * List query — the SAME params every list API will take (rule: everything is param based):
 *   ?search=priya&status=paid&from=2026-12-01&to=2026-12-24&page=2&limit=15
 * In the static phase the admin applies them to the in-memory data; later the page sends them to the API.
 */
export const DEFAULT_LIMIT = 15;
export const LIMIT_OPTIONS = [15, 30, 50];

export type ListParams = {
  search: string;
  /** Extra filters by name (status, boutique, method…); '' = all. */
  filters: Record<string, string>;
  from: string;
  to: string;
  page: number;
  limit: number;
};

export type ListConfig<T> = {
  /** Text fields the global search looks in. */
  search: (row: T) => (string | number | undefined)[];
  /** ISO date/time of the row for the from/to filter. */
  date?: (row: T) => string | undefined;
  /** How each filter name matches a row. */
  filters?: Record<string, (row: T, value: string) => boolean>;
};

const norm = (s: string) => s.toLowerCase().normalize('NFKD');

/** Every word must appear in one of the fields ("sri vani" → "Sri Vani Boutique"). */
export function matchesSearch(query: string, fields: (string | number | undefined)[]): boolean {
  const hay = norm(fields.filter(f => f !== undefined && f !== '').join(' '));
  return norm(query)
    .split(/\s+/)
    .filter(Boolean)
    .every(w => hay.includes(w));
}

export function applyList<T>(rows: T[], p: ListParams, cfg: ListConfig<T>): { rows: T[]; total: number } {
  const q = p.search.trim();
  const filtered = rows.filter(row => {
    if (q && !matchesSearch(q, cfg.search(row))) return false;
    for (const [name, value] of Object.entries(p.filters)) {
      if (value && cfg.filters?.[name] && !cfg.filters[name](row, value)) return false;
    }
    if (cfg.date && (p.from || p.to)) {
      const day = cfg.date(row)?.slice(0, 10);
      if (!day) return false;
      if (p.from && day < p.from) return false;
      if (p.to && day > p.to) return false;
    }
    return true;
  });
  const start = (p.page - 1) * p.limit;
  return { rows: filtered.slice(start, start + p.limit), total: filtered.length };
}
