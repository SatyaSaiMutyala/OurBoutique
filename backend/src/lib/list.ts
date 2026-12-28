import { z } from './zod.js';

/** Every list API: 15 records a page by default (project rule), at most 100. */
export const DEFAULT_LIMIT = 15;
export const MAX_LIMIT = 100;

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a date like 2026-12-25.')
  .refine(v => !Number.isNaN(Date.parse(`${v}T00:00:00Z`)), 'Enter a valid date.');

const emptyToUndefined = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? undefined : v);

/**
 * Query params shared by every list API:
 *   ?search=priya&from=2026-12-01&to=2026-12-25&sort=-createdAt&page=2&limit=15
 * Each list adds its own filters with `.extend({ status: … })`.
 */
export const listQuery = z.object({
  page: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).default(1)),
  limit: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).max(MAX_LIMIT).default(DEFAULT_LIMIT)),
  search: z.preprocess(emptyToUndefined, z.string().trim().max(100).optional()),
  from: z.preprocess(emptyToUndefined, isoDate.optional()),
  to: z.preprocess(emptyToUndefined, isoDate.optional()),
  sort: z.preprocess(emptyToUndefined, z.string().max(40).optional()),
});

export type ListQuery = z.output<typeof listQuery>;

export type PageMeta = { page: number; limit: number; total: number; totalPages: number };

export const pageArgs = (q: Pick<ListQuery, 'page' | 'limit'>) => ({ skip: (q.page - 1) * q.limit, take: q.limit });

export const pageMeta = (q: Pick<ListQuery, 'page' | 'limit'>, total: number): PageMeta => ({
  page: q.page,
  limit: q.limit,
  total,
  totalPages: Math.max(1, Math.ceil(total / q.limit)),
});

/** India time: a date filter means that whole day in IST. `to` is inclusive. */
const IST = '+05:30';
export function dateRange(q: Pick<ListQuery, 'from' | 'to'>): { gte?: Date; lt?: Date } | undefined {
  if (!q.from && !q.to) return undefined;
  const range: { gte?: Date; lt?: Date } = {};
  if (q.from) range.gte = new Date(`${q.from}T00:00:00${IST}`);
  if (q.to) {
    const end = new Date(`${q.to}T00:00:00${IST}`);
    end.setUTCDate(end.getUTCDate() + 1);
    range.lt = end;
  }
  return range;
}

/** Builds { field: value } for a dotted path: nest('customer.name', x) → { customer: { name: x } } */
function nest(path: string, value: unknown): Record<string, unknown> {
  return path
    .split('.')
    .reverse()
    .reduce<unknown>((acc, key) => ({ [key]: acc }), value) as Record<string, unknown>;
}

/**
 * One `search` box across several fields (project rule: global search).
 * MySQL's default collation compares case-insensitively.
 */
export function searchWhere(search: string | undefined, fields: string[]) {
  if (!search) return undefined;
  return { OR: fields.map(f => nest(f, { contains: search })) };
}

/**
 * `sort=createdAt` (ascending) or `sort=-createdAt` (descending), limited to the columns a list allows.
 * Unknown values fall back to the default instead of failing.
 */
export function sortBy(sort: string | undefined, allowed: readonly string[], fallback: Record<string, 'asc' | 'desc'>) {
  if (!sort) return fallback;
  const desc = sort.startsWith('-');
  const field = desc ? sort.slice(1) : sort;
  if (!allowed.includes(field)) return fallback;
  return nest(field, desc ? 'desc' : 'asc') as Record<string, 'asc' | 'desc'>;
}
