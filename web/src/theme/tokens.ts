/**
 * Design tokens taken 1:1 from the web design HTML.
 * Use these (never raw hex) in components: `colors.primary`, `gradients.primaryButton`, …
 */
export const colors = {
  /* Brand */
  primary: '#8E1655',
  primaryDeep: '#7A0A4E',
  primaryBright: '#A3196A',
  accent: '#E45A84',
  accentDeep: '#B4184E',
  heart: '#E0245E',
  heading: '#3B0A23',

  /* Text */
  text: '#2B1630',
  textBody: '#4A3A4F',
  textMuted: '#6E5A72',
  textFaint: '#A796AA',

  /* Surfaces */
  white: '#FFFFFF',
  page: '#FFF9FB',
  body: '#FBE6F0',
  tint: '#FDEFF4',
  tintSoft: '#FFF5F9',
  tintSoftAlt: '#FFF7FA',
  tintPink: '#FBE3EE',
  tintMuted: '#FBF1F6',
  tintDisabled: '#F6F0F3',

  /* Lines */
  border: '#F1D9E4',
  borderStrong: '#E7CFDB',
  borderAccent: '#E7A6BE',
  borderMuted: '#C9B4C3',

  /* Pinks */
  pink100: '#F7E6EE',
  pink200: '#F3CADB',
  pink300: '#F3B9D2',
  pink400: '#F9A1BA',

  /* Status / accents */
  success: '#22894D',
  successBright: '#3FB37F',
  successTint: '#E4F4EA',
  gold: '#FFD15C',
  star: '#F5A623',
  amberText: '#B07C00',
  amberTint: '#FFF3CF',
  orange: '#C2610C',
  violet: '#5B45B0',
  violetBright: '#7C5CD6',
  violetSoft: '#8C5CCB',
  violetTint: '#F1E4F7',
  purple: '#66288C',
  blue: '#5B8DEF',

  /* Footer / dark */
  footerTop: '#5E0C33',
  footerBottom: '#3B0721',
  darkPlum: '#2B0A1D',
  wine: '#660C33',
} as const;

export type ColorToken = keyof typeof colors;

export const gradients = {
  primaryButton: `linear-gradient(180deg,${colors.primaryBright} 0%,${colors.primaryDeep} 100%)`,
  footer: `linear-gradient(180deg,${colors.footerTop} 0%,${colors.footerBottom} 100%)`,
  pinkBanner: 'linear-gradient(105deg,#E57B9D 0%,#F2A9BF 60%,#F6C3D2 100%)',
  violet: `linear-gradient(90deg,${colors.violet} 0%,${colors.violetSoft} 100%)`,
  lookOverlay: 'linear-gradient(180deg,transparent,rgba(60,8,38,.85))',
} as const;

export const shadows = {
  header: '0 6px 20px rgba(122,10,78,0.05)',
  button: '0 8px 18px rgba(122,10,78,0.25)',
  buttonStrong: '0 8px 18px rgba(122,10,78,0.28)',
  card: '0 18px 40px rgba(122,10,78,0.08)',
  cardHover: '0 18px 40px rgba(122,10,78,.16)',
  lift: '0 10px 24px rgba(122,10,78,.14)',
  floating: '0 20px 44px rgba(122,10,78,0.16)',
} as const;

export const fonts = {
  body: "'DM Sans', system-ui, -apple-system, 'Segoe UI', sans-serif",
  heading: "'Lora', Georgia, serif",
  script: "'Great Vibes', cursive",
} as const;

export const radii = {
  sm: 10,
  md: 12,
  lg: 16,
  xl: 18,
  card: 22,
  panel: 24,
  hero: 28,
  pill: 999,
} as const;

/** Max content width of `.wrap` in the design. */
export const CONTENT_MAX_WIDTH = 1240;
