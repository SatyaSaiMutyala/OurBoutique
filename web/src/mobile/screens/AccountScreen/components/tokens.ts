import type { CSSProperties } from 'react';
import { app } from '../../../theme';

/**
 * App colours used by the account screens that are not (yet) in `mobile/theme.ts`
 * (values 1:1 with mobile/user-app/src/theme/colors.ts).
 */
export const extraColors = {
  dangerTint: '#FDE4E4',
  infoTint: '#DDEBFB',
  infoText: '#2563A8',
  warningTintStrong: '#FDEBD6',
  violet: '#5B45B0',
  borderAccent: '#E7A6BE',
  white85: 'rgba(255,255,255,0.85)',
  white80: 'rgba(255,255,255,0.8)',
} as const;

/** RN `<FadeInUp index={n}>` → global.css "fu dN" classes (index 0 = no delay). */
export const fadeInUp = (index = 0) => (index > 0 ? `fu d${Math.min(index, 9)}` : 'fu');

/** Reset for <button> elements styled as app rows / tiles. */
export const buttonReset = {
  border: 'none',
  background: 'transparent',
  padding: 0,
  margin: 0,
  font: 'inherit',
  color: 'inherit',
  textAlign: 'inherit',
  cursor: 'pointer',
  WebkitTapHighlightColor: 'transparent',
} as const;

/** Soft bordered card of the redesign (white, 1px card border, 16px radius, very light shadow). */
export const brandCard: CSSProperties = {
  background: '#fff',
  border: `1px solid ${app.brand.cardBorder}`,
  borderRadius: 16,
  boxShadow: app.brand.cardShadow,
  boxSizing: 'border-box',
};

/** Left edge of hero photos fades into the card (design: heroes). */
export const heroPhotoMask: CSSProperties = {
  maskImage: 'linear-gradient(90deg, transparent, #000 25%)',
  WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 25%)',
};

/** Serif title style (Lora 700, dark plum). */
export const serifTitle = (size: number): CSSProperties => ({
  margin: 0,
  fontFamily: app.fonts.serif,
  fontWeight: 700,
  fontSize: size,
  lineHeight: 1.2,
  letterSpacing: -0.2,
  color: app.brand.heading,
});

/** Ids linking AppTabs tabs to their tab panel. */
export const tabPanelId = (idPrefix: string) => `${idPrefix}-panel`;
export const tabId = (idPrefix: string, key: string) => `${idPrefix}-tab-${key}`;
