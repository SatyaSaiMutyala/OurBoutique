/**
 * App colour tokens used by the booking screens that are not (yet) in `mobile/theme`
 * (values 1:1 from mobile/user-app/src/theme/colors.ts).
 */
export const bookingColors = {
  surfaceDisabled: '#F6F0F3',
  tintPurple: '#E3CFF0',
  borderMuted: '#C9B4C3',
  borderDashed: '#D99AB6',
  purple: '#66288C',
  violet: '#5B45B0',
  violetBright: '#7C5CD6',
  successBright: '#3FB37F',
  info: '#5B8DEF',
  promoTint: '#EAF5EC',
  promoText: '#1D5E37',
  tipTint: '#F1E4F7',
  tipText: '#4B1D5E',
  pinkGlow: '#FFD7E8',
  confetti: '#F9A1BA',
} as const;

/** RN FadeInUp `index` → the design's `fu d1…d9` classes (60ms steps). */
export const fadeInUp = (index = 0) => (index > 0 ? `fu d${Math.min(index, 9)}` : 'fu');

/** Phones vs tablets inside the phone UI (RN `useResponsive` tablet breakpoint). */
export const TABLET_QUERY = '(min-width:600px)';
