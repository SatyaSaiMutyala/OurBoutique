import type { ImageSourcePropType } from 'react-native';
import { images } from '../assets/images';
import { APP_CONTENT } from '../contract';
import type { Boutique } from '../types/models';
import { boutiques, findBoutique } from './boutiques';
import { findShopCategory, products, type Product } from './shop';

/** App search over boutiques, dresses and tailoring styles (same matching as the website). */
/** The admin's chips (App content → Popular searches). Read at render. */
export const popularSearches = (): readonly string[] => APP_CONTENT.popularSearches;

type StyleCategory = { id: string; name: string; image: ImageSourcePropType };

export const styleCategories: StyleCategory[] = [
  { id: 'blouse', name: 'Blouses', image: images.categories.blouse },
  { id: 'kurti-set', name: 'Kurti sets', image: images.categories.kurti },
  { id: 'lehenga', name: 'Lehengas', image: images.categories.lehenga },
  { id: 'gown', name: 'Gowns', image: images.categories.gown },
  { id: 'saree-blouse', name: 'Saree blouses', image: images.categories.sareeBlouse },
  { id: 'anarkali', name: 'Anarkalis', image: images.categories.anarkali },
];

/** Every word must appear somewhere ("sri vani" → "Sri Vani Boutique"); a trailing "s" is optional. */
const matches = (q: string, ...fields: (string | undefined)[]) => {
  const hay = fields.filter(Boolean).join(' ').toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every(w => hay.includes(w) || (w.endsWith('s') && hay.includes(w.slice(0, -1))));
};

export type SearchResults = { boutiques: Boutique[]; products: Product[]; styles: StyleCategory[]; count: number };

/** Results grouped by kind; `null` for an empty query. */
export function searchAll(query: string): SearchResults | null {
  const q = query.trim();
  if (!q) return null;
  const found = {
    boutiques: boutiques.filter(b => matches(q, b.name, b.area, b.tags.join(' '))),
    products: products.filter(p => matches(q, p.name, findShopCategory(p.categoryId)?.name, p.fabric, findBoutique(p.boutiqueId)?.name)),
    styles: styleCategories.filter(s => matches(q, s.name, s.id.replace('-', ' '))),
  };
  return { ...found, count: found.boutiques.length + found.products.length + found.styles.length };
}
