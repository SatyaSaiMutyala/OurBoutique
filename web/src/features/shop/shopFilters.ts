import { findBoutique } from '../../data/boutiques';
import { discountPct, PRODUCTS, SIZES, type Product, type Size } from '../../data/shop';

/** Price buckets of the filter sidebar (₹, selling price). */
export const PRICE_BUCKETS = [
  { id: 'u1000', label: 'Under ₹1,000', min: 0, max: 999 },
  { id: '1000-2000', label: '₹1,000 – ₹2,000', min: 1000, max: 2000 },
  { id: '2000-3000', label: '₹2,000 – ₹3,000', min: 2001, max: 3000 },
  { id: 'o3000', label: 'Above ₹3,000', min: 3001, max: Number.POSITIVE_INFINITY },
] as const;
export type PriceBucketId = (typeof PRICE_BUCKETS)[number]['id'];

export const SORT_OPTIONS = [
  { id: 'popular', label: 'Popularity' },
  { id: 'price-asc', label: 'Price: Low to High' },
  { id: 'price-desc', label: 'Price: High to Low' },
  { id: 'discount', label: 'Biggest Discount' },
  { id: 'rating', label: 'Customer Rating' },
] as const;
export type SortId = (typeof SORT_OPTIONS)[number]['id'];

export type ShopFilters = {
  prices: PriceBucketId[];
  boutiques: string[];
  sizes: Size[];
  /** Only 4.5★ and above. */
  topRated: boolean;
};

export const EMPTY_FILTERS: ShopFilters = { prices: [], boutiques: [], sizes: [], topRated: false };

export const activeFilterCount = (f: ShopFilters) => f.prices.length + f.boutiques.length + f.sizes.length + (f.topRated ? 1 : 0);

/** Each group is OR-ed inside, groups are AND-ed together. */
export function applyFilters(products: Product[], f: ShopFilters): Product[] {
  const buckets = PRICE_BUCKETS.filter(b => f.prices.includes(b.id));
  return products.filter(
    p =>
      (!buckets.length || buckets.some(b => p.price >= b.min && p.price <= b.max)) &&
      (!f.boutiques.length || f.boutiques.includes(p.boutiqueId)) &&
      (!f.sizes.length || f.sizes.some(s => p.sizes.includes(s))) &&
      (!f.topRated || p.rating >= 4.5),
  );
}

/** Stable sort; "popular" keeps the catalogue (design) order. */
export function sortProducts(products: Product[], sort: SortId): Product[] {
  const list = [...products];
  switch (sort) {
    case 'price-asc':
      return list.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return list.sort((a, b) => b.price - a.price);
    case 'discount':
      return list.sort((a, b) => discountPct(b) - discountPct(a));
    case 'rating':
      return list.sort((a, b) => b.rating - a.rating);
    default:
      return list;
  }
}

/** Boutiques that sell at least one dress, for the filter list. */
export const shopBoutiques = () =>
  [...new Set(PRODUCTS.map(p => p.boutiqueId))].map(id => findBoutique(id)).filter((b): b is NonNullable<typeof b> => Boolean(b));

export const FILTER_SIZES = SIZES;

export const toggle = <T,>(list: readonly T[], value: T): T[] => (list.includes(value) ? list.filter(v => v !== value) : [...list, value]);
