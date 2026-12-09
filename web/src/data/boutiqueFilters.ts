/** Options for the Boutiques page toolbar + filter panel (design "02 · Boutiques"). */

export type SortId = 'recommended' | 'top' | 'nearest';

export const SORT_OPTIONS: { id: SortId; label: string }[] = [
  { id: 'recommended', label: 'Recommended' },
  { id: 'top', label: 'Top rated' },
  { id: 'nearest', label: 'Nearest' },
];

export type FilterOption = { id: string; label: string };

/** "Style" — the four the design lists; ids are style category ids (`boutique.categories`). */
export const STYLE_FILTERS: FilterOption[] = [
  { id: 'blouse', label: 'Blouse' },
  { id: 'kurti-set', label: 'Kurti set' },
  { id: 'lehenga', label: 'Lehenga' },
  { id: 'gown', label: 'Gown' },
];

/** Remaining style categories (reachable from Home "Shop by style"), revealed by "More styles". */
export const MORE_STYLE_FILTERS: FilterOption[] = [
  { id: 'saree-blouse', label: 'Saree blouse' },
  { id: 'anarkali', label: 'Anarkali' },
];

export type DeliveryId = 'fastrack' | 'standard';

export const DELIVERY_FILTERS: { id: DeliveryId; label: string }[] = [
  { id: 'fastrack', label: 'Fastrack 24 hrs' },
  { id: 'standard', label: 'Standard 3–4 days' },
];

export const RATING_FILTERS: { value: number; label: string }[] = [
  { value: 4.5, label: '4.5 & above' },
  { value: 4, label: '4.0 & above' },
];

export type VisitId = 'today' | 'tomorrow';

export const VISIT_FILTERS: { id: VisitId; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'tomorrow', label: 'Tomorrow' },
];

/** "Price per blouse" slider (₹). `initial` is the design's default position. */
export const PRICE_RANGE = { min: 500, max: 2000, step: 50, initial: 900 } as const;
