/**
 * Font families bundled in src/assets/fonts (linked natively for iOS + Android).
 * React Native cannot synthesise weights for custom fonts reliably,
 * so every weight maps to its own static font file.
 */
export const fontFamilies = {
  regular: 'DMSans-Regular',
  medium: 'DMSans-Medium',
  semibold: 'DMSans-SemiBold',
  bold: 'DMSans-Bold',
  extrabold: 'DMSans-ExtraBold',
  script: 'GreatVibes-Regular',
  serifMedium: 'Lora-Medium',
  serifSemibold: 'Lora-SemiBold',
  serifBold: 'Lora-Bold',
  serifItalic: 'Lora-Italic',
} as const;

export type FontWeight = 'regular' | 'medium' | 'semibold' | 'bold' | 'extrabold';
export type FontFamilyToken = keyof typeof fontFamilies;
