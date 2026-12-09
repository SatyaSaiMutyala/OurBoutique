/**
 * Colour tokens taken 1:1 from the "My Style Boutique" user-app design.
 * Never hard-code hex values in screens — add a token here instead.
 */
export const colors = {
  // Brand
  primary: '#8E1655',
  primaryDark: '#7A0A4E',
  primaryDeep: '#660C33',
  primaryBright: '#A3196A',
  accent: '#E45A84',
  accentDark: '#B4184E',
  pin: '#C2185B',

  // Surfaces
  background: '#F3E6EC',
  surface: '#FFFFFF',
  surfaceMuted: '#F7EEF2',
  surfaceSelected: '#FFF5F9',
  surfaceDisabled: '#F6F0F3',
  tintPink: '#FBE3EE',
  tintPinkSoft: '#F7E6EE',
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
  border: '#F1D9E4',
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
  transparent: 'transparent',

  // Partner app
  partnerHeroTop: '#7E1749',
  blueTint: '#EAF0FD',
  blueText: '#2F5FB8',
  tintPinkStrong: '#FBD3E4',
  online: '#3FE07F',
  successBrightAlt: '#22B35E',
  toggleOff: '#D9C6DE',
  // — vendor:onboarding —
  onbSplashStripe: 'rgba(255,255,255,0.025)',
  onbSplashRing: 'rgba(255,160,200,0.25)',
  onbChipBg: 'rgba(249,161,186,0.2)',
  onbChipText: '#FDE7F0',
  onbProgressTrack: 'rgba(255,255,255,0.22)',
  onbTileNeutral: '#F4EEF1',
  onbIdPeach: '#FDE9D8',
  onbIdMint: '#E7F3E8',
  onbIdPhoto: '#D9C9CF',
  onbIdLine: '#C9B4BE',
  onbPricePill: '#FDEFF4',
  onbGoldTint: '#FFF6DA',
  onbGoldText: '#6A4A06',
  onbGoldIcon: '#B07C00',
  // — vendor:orders —
  ordAlert: '#FCD959',
  ordAlertInk: '#3A2400',
  ordAlertRing: 'rgba(252,217,89,0.3)',
  ordRingTrack: 'rgba(255,255,255,0.15)',
  ordGlass: 'rgba(255,255,255,0.12)',
  ordDivider: 'rgba(255,255,255,0.18)',
  ordMapBg: '#ECEFEA',
  ordMapPark: '#DDE8D6',
  ordMapWater: '#D9E6F2',
  ordMapRoad: '#F4D27A',
  ordMapPin: '#E0245E',
  ordMapPinShadow: 'rgba(224,36,94,0.35)',
  ordStampTint: '#F6EEF3',
  // — vendor:work —
  reviewTint: '#FBF1F6',
  // — vendor:money-store —
  white35: 'rgba(255,255,255,0.35)',
  storeScrimTop: 'rgba(102,12,51,0.6)',
  storeScrimBottom: 'rgba(102,12,51,0.92)',
  verifiedTint: '#CDEFD8',
  verifiedText: '#1D6B3A',
} as const;

export type ColorToken = keyof typeof colors;
