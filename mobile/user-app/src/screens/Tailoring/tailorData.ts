import type { ImageSourcePropType } from 'react-native';
import { images } from '../../assets/images';

export type StyleChip = {
  key: string;
  label: string;
  /** Style id; null = every style ("Women's Wear"). */
  styleId: string | null;
  glyph: ImageSourcePropType;
};

/** Category tiles of "Book Tailor". */
export const STYLE_CHIPS: StyleChip[] = [
  { key: 'womens', label: "Women's Wear", styleId: null, glyph: images.v2.chips.womens },
  { key: 'kurtis', label: 'Kurtis', styleId: 'kurti-set', glyph: images.v2.chips.kurtis },
  { key: 'sarees', label: 'Sarees', styleId: 'saree-blouse', glyph: images.v2.chips.sarees },
  { key: 'lehengas', label: 'Lehengas', styleId: 'lehenga', glyph: images.v2.chips.lehengas },
  { key: 'blouses', label: 'Blouses', styleId: 'blouse', glyph: images.v2.chips.blouses },
];

/** Styles behind the "More" tile. */
export const MORE_STYLES = [
  { id: 'gown', label: 'Gowns' },
  { id: 'anarkali', label: 'Anarkalis' },
];
