/**
 * Design tokens taken 1:1 from the web design HTML.
 * Use these (never raw hex) in components: `colors.primary`, `gradients.primaryButton`, …
 */
export const colors = {
  /* Brand */
  primary: '#6E0A5E',
  primaryDeep: '#4A0840',
  primaryBright: '#8E0A78',
  accent: '#C2187E',
  accentDeep: '#A0156E',
  heart: '#E5197C',
  heading: '#3B0A36',

  /* Text */
  text: '#1F1420',
  textBody: '#4A3A4F',
  textMuted: '#5B4A5C',
  textFaint: '#A796AA',

  /* Surfaces */
  white: '#FFFFFF',
  page: '#FFFFFF',
  body: '#FFFFFF',
  tint: '#FCF4FD',
  tintSoft: '#FDF8FD',
  tintSoftAlt: '#FBF6FB',
  tintPink: '#FCD9EA',
  tintMuted: '#F9EEF8',
  tintDisabled: '#F6F0F3',

  /* Lines */
  border: '#EFE1F0',
  borderStrong: '#E4D3E6',
  borderAccent: '#E2A6CF',
  borderMuted: '#C9B4C3',

  /* Pinks */
  pink100: '#F9E8F6',
  pink200: '#F3CDE6',
  pink300: '#EFB6DA',
  pink400: '#F29BCB',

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
  footerTop: '#5A0A4D',
  footerBottom: '#3B0A36',
  darkPlum: '#2A0826',
  wine: '#6E0A5E',
} as const;

export type ColorToken = keyof typeof colors;

export const gradients = {
  primaryButton: `linear-gradient(180deg,${colors.primaryBright} 0%,${colors.primaryDeep} 100%)`,
  footer: `linear-gradient(180deg,${colors.footerTop} 0%,${colors.footerBottom} 100%)`,
  pinkBanner: 'linear-gradient(100deg,#FCE7F1 0%,#F8D8E8 100%)',
  violet: `linear-gradient(90deg,${colors.violet} 0%,${colors.violetSoft} 100%)`,
  lookOverlay: 'linear-gradient(180deg,transparent,rgba(59,10,54,.85))',
} as const;

export const shadows = {
  header: '0 6px 20px rgba(110,10,94,0.05)',
  button: '0 8px 18px rgba(110,10,94,0.25)',
  buttonStrong: '0 8px 18px rgba(110,10,94,0.28)',
  card: '0 18px 40px rgba(110,10,94,0.08)',
  cardHover: '0 18px 40px rgba(110,10,94,.16)',
  lift: '0 10px 24px rgba(110,10,94,.14)',
  floating: '0 20px 44px rgba(110,10,94,0.16)',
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

/**
 * Redesign v2 (web/design/mobile-v2) — the same brand language on phone and desktop:
 * plum headings + pills, magenta links, lavender/pink cards, peach/pink hero gradients.
 */
export const brand = {
  plum: '#6E0A5E',
  plumDeep: '#4A0840',
  heading: '#3B0A36',
  magenta: '#C2187E',
  badge: '#E5197C',
  navActive: '#8E0A78',
  navPill: '#FCD9EA',
  lavenderCard: '#FCF4FD',
  pinkCard: '#FDE4F0',
  cardBorder: '#EFE1F0',
  chipTile: '#F9E8F6',
  tagBg: '#FBE3F2',
  tagText: '#A0156E',
  productBg: '#F8F3EF',
  divider: '#EEE7EF',
  verified: '#1E2A44',
  star: '#F5B800',
  heroPeach: 'linear-gradient(100deg,#FCE6D6 0%,#FAE9E1 55%,#F7E3DC 100%)',
  heroPink: 'linear-gradient(100deg,#FCE7F1 0%,#F8D8E8 100%)',
  promoLavender: 'linear-gradient(100deg,#F8E9FB 0%,#F3DDF6 100%)',
  cardShadow: '0 2px 10px rgba(110,10,94,0.06)',
  cardShadowHover: '0 14px 32px rgba(110,10,94,0.12)',
} as const;

/** Max content width of `.wrap` in the design. */
export const CONTENT_MAX_WIDTH = 1240;
