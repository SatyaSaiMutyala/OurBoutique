import type { GradientDef } from './gradients';

/**
 * Tokens of the plum / magenta redesign — 1:1 with the website's phone view
 * (web/src/mobile/theme.ts → `app.brand`): white pages, logo header, serif section titles,
 * plum pill buttons, soft lavender / pink cards, 5-tab bar with a pink "Shop Now" pill.
 */
export const brand = {
  plum: '#6E0A5E',
  plumDeep: '#4A0840',
  heading: '#3B0A36',
  magenta: '#C2187E',
  badge: '#E5197C',
  navActive: '#8E0A78',
  navInactive: '#2B1F2C',
  navPill: '#FCD9EA',
  lavenderCard: '#FCF4FD',
  pinkCard: '#FDE4F0',
  cardBorder: '#EFE1F0',
  chipTile: '#F9E8F6',
  tagBg: '#FBE3F2',
  tagText: '#A0156E',
  productBg: '#F8F3EF',
  tileBg: '#F7EFEA',
  tileStrip: '#FBF6F3',
  divider: '#EEE7EF',
  stepIdle: '#B9AEC0',
  stepLine: '#E4E0EE',
  stepLineOn: '#D9B6CF',
  verified: '#1E2A44',
  star: '#F5B800',
  text: '#1F1420',
  textMuted: '#5B4A5C',
  logoDisc: '#3A2010',
  logoGold: '#E8C36A',
  logoRing: 'rgba(232,195,106,0.25)',
  /** Side gutter of the redesign. */
  gutter: 14,
} as const;

export const brandGradients = {
  heroPeach: { colors: ['#FCE6D6', '#FAE9E1', '#F7E3DC'], locations: [0, 0.55, 1], angle: 100 },
  heroPink: { colors: ['#FCE7F1', '#F8D8E8'], angle: 100 },
  promoLavender: { colors: ['#F8E9FB', '#F3DDF6'], angle: 100 },
} satisfies Record<string, GradientDef>;
