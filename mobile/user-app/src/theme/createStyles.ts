import { useMemo } from 'react';
import { StyleSheet, type ImageStyle, type TextStyle, type ViewStyle } from 'react-native';
import { useResponsive } from '../hooks/useResponsive';
import { colors } from './colors';
import { fontFamilies } from './typography';
import { shadows } from './shadows';
import type { Metrics } from './responsive';

export type StyleTheme = Metrics & {
  colors: typeof colors;
  fonts: typeof fontFamilies;
  shadows: typeof shadows;
};

type NamedStyles = Record<string, ViewStyle | TextStyle | ImageStyle>;

/**
 * Responsive StyleSheet factory. Styles are rebuilt only when the window size changes.
 *
 *   const useStyles = createStyles(({ s, fs, colors }) => ({
 *     title: { fontSize: fs(16), padding: s(16), color: colors.text },
 *   }));
 *   const styles = useStyles();
 */
export function createStyles<S extends NamedStyles>(factory: (theme: StyleTheme) => S & NamedStyles) {
  return function useStyles(): Readonly<S> {
    const metrics = useResponsive();
    return useMemo(
      () => StyleSheet.create(factory({ ...metrics, colors, fonts: fontFamilies, shadows }) as S & Parameters<typeof StyleSheet.create>[0]),
      [metrics],
    );
  };
}
