/**
 * Colour tokens — 1:1 with the website's phone view (web/src/mobile/theme.ts → `app.colors`).
 * Never hard-code hex values in screens — add a token here instead.
 */
export const colors = {
  // Brand
  primary: '#7A0B66',
  primaryDark: '#5E0A4E',
  primaryDeep: '#45073A',
  primaryBright: '#93127C',
  accent: '#C2187E',
  accentDark: '#B4184E',
  pin: '#C2185B',

  // Surfaces
  background: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceMuted: '#FBF3FA',
  surfaceSelected: '#FFF5F9',
  surfaceDisabled: '#F6F0F3',
  tintPink: '#FCE4F1',
  tintPinkSoft: '#FBEFF7',
  tintLavender: '#ECE6FA',
  tintPurple: '#E3CFF0',
  progressTrack: '#F3DCE6',

  // Text
  text: '#2B1630',
  textStrong: '#1A0F1C',
  textBody: '#4A3A4F',
  textMuted: '#6E5A72',
  textSubtle: '#8A7A8E',
  textDisabled: '#A796AA',
  textPlaceholder: '#B9A8BC',
  white: '#FFFFFF',
  whiteMuted: 'rgba(255,255,255,0.82)',

  // Lines
  border: '#EFE1F0',
  borderStrong: '#E7CFDB',
  borderMuted: '#C9B4C3',

  // Status
  success: '#22894D',
  successBright: '#3FB37F',
  successTint: '#E4F4EA',
  warning: '#C2610C',
  warningTint: '#FFF6E9',
  warningBorder: '#F6E0C4',
  warningTrack: '#F6DDC0',
  info: '#5B8DEF',
  violet: '#5B45B0',
  violetBright: '#7C5CD6',
  purple: '#66288C',
  star: '#F5A623',
  highlight: '#FFD15C',

  // Feature tints (from the design)
  dangerTint: '#FDE4E4',
  infoTint: '#DDEBFB',
  infoText: '#2563A8',
  warningTintStrong: '#FDEBD6',
  promoTint: '#EAF5EC',
  promoText: '#1D5E37',
  promoInk: '#3B0A23',
  tipTint: '#F1E4F7',
  tipText: '#4B1D5E',
  peachTint: '#FCE7D9',
  peachText: '#6A3A12',
  surfaceSelectedSoft: '#FFF7FA',
  pinkGlow: '#FFD7E8',
  confetti: '#F9A1BA',
  borderAccent: '#E7A6BE',
  borderDashed: '#D99AB6',
  timelineTrack: '#E6D6DE',
  starFill: '#F5B21E',
  starStroke: '#E59A00',
  starEmpty: '#C9AFBE',
  snackbarError: '#FF8FA8',

  // Translucent whites (on gradient surfaces)
  white85: 'rgba(255,255,255,0.85)',
  white80: 'rgba(255,255,255,0.8)',
  white70: 'rgba(255,255,255,0.7)',
  white60: 'rgba(255,255,255,0.6)',
  white50: 'rgba(255,255,255,0.5)',
  white30: 'rgba(255,255,255,0.3)',
  white25: 'rgba(255,255,255,0.25)',
  white16: 'rgba(255,255,255,0.16)',
  white05: 'rgba(255,255,255,0.05)',
  accentRing: 'rgba(228,90,132,0.45)',
  pinShadow: 'rgba(194,24,91,0.35)',

  // Overlays
  overlayLight: 'rgba(255,255,255,0.14)',
  overlayFaint: 'rgba(255,255,255,0.06)',
  /** Dimmed backdrop behind bottom sheets (textStrong at 45%). */
  scrim: 'rgba(26,15,28,0.45)',
  transparent: 'transparent',
} as const;

export type ColorToken = keyof typeof colors;
