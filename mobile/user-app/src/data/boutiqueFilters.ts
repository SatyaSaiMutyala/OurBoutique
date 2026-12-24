import type { Boutique } from '../types/models';
import { boutiques } from './boutiques';

/** Filters shared by Tailoring (Book Tailor) and Boutiques — same options as the website. */
export type SortId = 'recommended' | 'top' | 'nearest';

export const SORT_OPTIONS: { id: SortId; label: string }[] = [
  { id: 'recommended', label: 'Recommended' },
  { id: 'top', label: 'Top rated' },
  { id: 'nearest', label: 'Nearest' },
];

/** Display name of a style id (chips, sheets, empty states). */
export const STYLE_NAMES: Record<string, string> = {
  'kurti-set': 'Kurtis',
  'saree-blouse': 'Sarees',
  lehenga: 'Lehengas',
  blouse: 'Blouses',
  gown: 'Gowns',
  anarkali: 'Anarkalis',
};

/** Service a style books on the boutique page. */
const SERVICE_FOR_STYLE: Record<string, string> = {
  anarkali: 'anarkali',
  'kurti-set': 'kurthi-set',
  'saree-blouse': 'saree-blouse',
  lehenga: 'lehenga-choli',
  blouse: 'blouse',
  gown: 'gown',
};

export const serviceForStyle = (styleId: string | null | undefined) => (styleId ? SERVICE_FOR_STYLE[styleId] : undefined);

export type BoutiqueFilters = {
  query: string;
  sort: SortId;
  styles: string[];
  fastrack: boolean;
  visitToday: boolean;
  topRated: boolean;
  offers: boolean;
};

export const noFilters: BoutiqueFilters = {
  query: '',
  sort: 'recommended',
  styles: [],
  fastrack: false,
  visitToday: false,
  topRated: false,
  offers: false,
};

const SORTERS: Record<SortId, ((a: Boutique, b: Boutique) => number) | null> = {
  recommended: null,
  top: (a, b) => b.rating - a.rating,
  nearest: (a, b) => a.distanceKm - b.distanceKm,
};

export function filterBoutiques(f: BoutiqueFilters): Boutique[] {
  const q = f.query.trim().toLowerCase();
  const list = boutiques.filter(
    b =>
      (!q || [b.name, b.area, ...b.tags].some(text => text.toLowerCase().includes(q))) &&
      (!f.styles.length || f.styles.some(id => b.categories.includes(id))) &&
      (!f.fastrack || !!b.fastrack) &&
      (!f.visitToday || b.homeVisitToday) &&
      (!f.topRated || b.rating >= 4.5) &&
      (!f.offers || !!b.offer),
  );
  const sorter = SORTERS[f.sort];
  return sorter ? list.sort(sorter) : list;
}

/** Ticked filters without the styles (badge on the Filters pill). */
export const countFilters = (f: BoutiqueFilters) => [f.fastrack, f.visitToday, f.topRated, f.offers].filter(Boolean).length;
