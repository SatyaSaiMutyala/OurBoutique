import type { CSSProperties } from 'react';
import { brand, fonts } from '../../../theme/tokens';

/** Serif bold heading of account cards (redesign v2). */
export const cardTitle = (size = 20): CSSProperties => ({
  margin: 0,
  fontFamily: fonts.heading,
  fontWeight: 700,
  fontSize: size,
  lineHeight: 1.3,
  color: brand.heading,
});

/** Magenta text action of a card header ("+ New booking", "View"). */
export const magentaLink: CSSProperties = { fontWeight: 700, fontSize: 14.5, color: brand.magenta };
