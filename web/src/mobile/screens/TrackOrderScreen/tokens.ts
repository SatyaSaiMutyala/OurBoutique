/**
 * App colour tokens used by the order screens that are not (yet) in `mobile/theme.ts`.
 * Values are 1:1 with mobile/user-app/src/theme/colors.ts.
 */
export const orderColors = {
  borderMuted: '#C9B4C3',
  warningBorder: '#F6E0C4',
  warningTintStrong: '#FDEBD6',
  promoTint: '#EAF5EC',
  promoText: '#1D5E37',
  tipTint: '#F1E4F7',
  tipText: '#4B1D5E',
  tintPurple: '#E3CFF0',
  peachTint: '#FCE7D9',
  peachText: '#6A3A12',
  surfaceSelectedSoft: '#FFF7FA',
  pinkGlow: '#FFD7E8',
  confetti: '#F9A1BA',
  timelineTrack: '#E6D6DE',
  starFill: '#F5B21E',
  starStroke: '#E59A00',
  starEmpty: '#C9AFBE',
  purple: '#66288C',
  violetBright: '#7C5CD6',
  successBright: '#3FB37F',
  info: '#5B8DEF',
  white80: 'rgba(255,255,255,0.8)',
  white70: 'rgba(255,255,255,0.7)',
  white50: 'rgba(255,255,255,0.5)',
  white30: 'rgba(255,255,255,0.3)',
  white16: 'rgba(255,255,255,0.16)',
  accentRing: 'rgba(228,90,132,0.45)',
} as const;

/** `fu dN` entrance class for a FadeInUp stagger index (0 → no delay). */
export const fadeUp = (index = 0) => (index > 0 ? `fu d${Math.min(index, 9)}` : 'fu');
