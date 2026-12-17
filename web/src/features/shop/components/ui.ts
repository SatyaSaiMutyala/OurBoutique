import type { CSSProperties } from 'react';
import { brand, colors, fonts } from '../../../theme/tokens';

/** Screen-reader-only text. */
export const visuallyHidden: CSSProperties = {
  position: 'absolute',
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
  border: 0,
};

/** Soft lavender card of the redesign. */
export const softCard: CSSProperties = {
  borderRadius: 18,
  background: brand.lavenderCard,
  border: `1px solid ${brand.cardBorder}`,
  boxShadow: brand.cardShadow,
};

/** Serif sub-heading (h2/h3 inside a page). */
export const serifHeading = (size = 22): CSSProperties => ({
  margin: 0,
  fontFamily: fonts.heading,
  fontWeight: 700,
  fontSize: size,
  lineHeight: 1.25,
  color: brand.heading,
});

export const muted: CSSProperties = { color: colors.textMuted };

/** Left edge of hero/promo photos fades into the card. */
export const photoFade = 'linear-gradient(90deg, transparent, #000 25%)';
