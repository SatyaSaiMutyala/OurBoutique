import type { CSSProperties } from 'react';
import { app } from '../../theme';

/** `fu dN` entrance class for a fade-up stagger index (0 → no delay). */
export const fadeUp = (index = 0) => (index > 0 ? `fu d${Math.min(index, 9)}` : 'fu');

/** Soft bordered white card of the redesign (1px cardBorder, 16px radius, very light shadow). */
export const brandCard = (extra?: CSSProperties): CSSProperties => ({
  background: app.colors.white,
  border: `1px solid ${app.brand.cardBorder}`,
  borderRadius: 16,
  boxShadow: app.brand.cardShadow,
  boxSizing: 'border-box',
  ...extra,
});

/** Tinted square icon tile (white / chipTile) used before titles. */
export const iconTile = (size: number, background: string = app.brand.chipTile): CSSProperties => ({
  width: size,
  height: size,
  flex: `0 0 ${size}px`,
  borderRadius: Math.round(size * 0.3),
  background,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
});

/** Body padding of the order screens: 14px gutter, room under the last card. */
export const ORDER_BODY_PADDING = `14px ${app.brand.gutter}px 24px`;

/** Hero / note tones of the redesign. */
export type BrandTone = 'pink' | 'peach' | 'lavender' | 'success';

export const TONE_BG: Record<BrandTone, string> = {
  pink: app.brand.heroPink,
  peach: app.brand.heroPeach,
  lavender: app.brand.promoLavender,
  success: app.colors.successTint,
};

export const TONE_ICON: Record<BrandTone, string> = {
  pink: app.brand.magenta,
  peach: app.colors.warning,
  lavender: app.brand.plum,
  success: app.colors.success,
};
