import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useResponsive } from '../../hooks/useResponsive';

export type ResponsiveContainerProps = {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Override the breakpoint max width (px, unscaled). */
  maxWidth?: number;
};

/**
 * Centres content in a readable column on tablets; full width on phones.
 * Backgrounds (headers, footers, sections) stay full-bleed — wrap only their *content*.
 */
export function ResponsiveContainer({ children, style, maxWidth }: ResponsiveContainerProps) {
  const { contentWidth, isTablet } = useResponsive();
  const width = maxWidth ?? contentWidth;
  return <View style={[isTablet && styles.centered, isTablet && { maxWidth: width }, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  centered: { width: '100%', alignSelf: 'center' },
});
