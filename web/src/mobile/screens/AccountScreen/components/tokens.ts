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
