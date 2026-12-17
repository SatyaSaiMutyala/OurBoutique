import { boutiques } from '../../../data/boutiques';
import type { Boutique } from '../../../types/models';
import { v2Images } from '../../assetsV2';

export type StyleChip = {
  key: string;
  label: string;
  /** Style category id (`data/categories`); null = every style ("Women's Wear"). */
  styleId: string | null;
  /** Cut-out glyph from the design (multiply on the tinted tile). */
  glyph: string;
};

/** Category tiles of "Book Tailor" (design 02), mapped to our tailoring style ids. */
export const STYLE_CHIPS: StyleChip[] = [
  { key: 'womens', label: "Women's Wear", styleId: null, glyph: v2Images.chips.womens },
  { key: 'kurtis', label: 'Kurtis', styleId: 'kurti-set', glyph: v2Images.chips.kurtis },
  { key: 'sarees', label: 'Sarees', styleId: 'saree-blouse', glyph: v2Images.chips.sarees },
  { key: 'lehengas', label: 'Lehengas', styleId: 'lehenga', glyph: v2Images.chips.lehengas },
  { key: 'blouses', label: 'Blouses', styleId: 'blouse', glyph: v2Images.chips.blouses },
];

/** Styles behind the "More" tile. */
export const MORE_STYLES: { id: string; label: string }[] = [
  { id: 'gown', label: 'Gowns' },
  { id: 'anarkali', label: 'Anarkalis' },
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

/**
 * Photo of a tailor row: the design's "tailor at work" photos for our first three boutiques,
 * the boutique's own photo after that — keyed by the boutique (not the row), so it never changes
 * when the list is filtered.
 */
export function tailorPhoto(b: Boutique): string {
  const i = boutiques.findIndex(x => x.id === b.id);
  return i >= 0 && i < v2Images.tailors.length ? v2Images.tailors[i] : b.image;
}
