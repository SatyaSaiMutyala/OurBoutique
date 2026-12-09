import { Text, type TextProps, type TextStyle } from 'react-native';
import { colors, fontFamilies, type ColorToken, type FontWeight } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';

export type AppTextProps = TextProps & {
  /** Design font size in px (scaled responsively). */
  size?: number;
  weight?: FontWeight;
  /** Theme colour token or any colour string. */
  color?: ColorToken | (string & {});
  align?: TextStyle['textAlign'];
  /** Design line height in px (scaled responsively). */
  lineHeight?: number;
  letterSpacing?: number;
  family?: 'sans' | 'script' | 'serif';
  strike?: boolean;
  underline?: boolean;
};

const weightToFamily: Record<FontWeight, string> = {
  regular: fontFamilies.regular,
  medium: fontFamilies.medium,
  semibold: fontFamilies.semibold,
  bold: fontFamilies.bold,
  extrabold: fontFamilies.extrabold,
};

function resolveColor(color: AppTextProps['color']) {
  if (!color) return colors.text;
  return (colors as Record<string, string>)[color] ?? color;
}

/** The only text primitive used in the app — DM Sans with responsive sizes. */
export function AppText({
  size = 14,
  weight = 'regular',
  color,
  align,
  lineHeight,
  letterSpacing,
  family = 'sans',
  strike,
  underline,
  style,
  maxFontSizeMultiplier = 1.3,
  ...rest
}: AppTextProps) {
  const { fs } = useResponsive();
  const fontFamily =
    family === 'script'
      ? fontFamilies.script
      : family === 'serif'
        ? weight === 'medium' || weight === 'regular'
          ? fontFamilies.serifMedium
          : fontFamilies.serifSemibold
        : weightToFamily[weight];

  return (
    <Text
      maxFontSizeMultiplier={maxFontSizeMultiplier}
      style={[
        {
          fontFamily,
          fontSize: fs(size),
          color: resolveColor(color),
          textAlign: align,
          lineHeight: lineHeight ? fs(lineHeight) : undefined,
          letterSpacing,
          textDecorationLine: strike ? 'line-through' : underline ? 'underline' : 'none',
        },
        style,
      ]}
      {...rest}
    />
  );
}
