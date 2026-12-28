/**
 * Site search over boutiques, shop dresses and tailoring styles.
 * Shared by the phone SearchScreen and the desktop Search page.
 */
import { APP_CONTENT } from '../contract';
import type { Boutique, StyleCategory } from '../types/models';
import { boutiques, findBoutique } from './boutiques';
import { styleCategories } from './categories';
import { findShopCategory, PRODUCTS, type Product } from './shop';

/** Suggestion chips shown before typing and when nothing matches — the admin's list (updated in place). */
export const POPULAR_SEARCHES: readonly string[] = APP_CONTENT.popularSearches;

const norm = (s: string) => s.toLowerCase().normalize('NFKD');

/** Every word of the query must appear somewhere in the haystack ("sri vani" → "Sri Vani Boutique"); a trailing "s" is optional. */
export const matchesQuery = (q: string, ...fields: (string | undefined)[]) => {
  const hay = norm(fields.filter(Boolean).join(' '));
  return norm(q)
    .split(/\s+/)
    .filter(Boolean)
    .every(w => hay.includes(w) || (w.endsWith('s') && hay.includes(w.slice(0, -1))));
};

export type SearchResults = {
  boutiques: Boutique[];
  products: Product[];
  styles: StyleCategory[];
};

/** Results grouped by kind; `null` for an empty query. */
export function searchAll(query: string): SearchResults | null {
  const q = query.trim();
  if (!q) return null;
  return {
    boutiques: boutiques.filter(b => matchesQuery(q, b.name, b.area, b.tags.join(' '))),
    products: PRODUCTS.filter(p => matchesQuery(q, p.name, findShopCategory(p.categoryId)?.name, p.fabric, findBoutique(p.boutiqueId)?.name)),
    styles: styleCategories.filter(s => matchesQuery(q, s.name, s.id.replace('-', ' '))),
  };
}

export const resultCount = (r: SearchResults | null) => (r ? r.boutiques.length + r.products.length + r.styles.length : 0);
