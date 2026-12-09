import { Children, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useResponsive } from '../../hooks/useResponsive';
import type { ResponsiveValue } from '../../theme';

export type ResponsiveGridProps = {
  children: ReactNode;
  /** Number of columns, optionally per breakpoint: { phone: 4, tablet: 6, largeTablet: 8 } */
  columns: ResponsiveValue<number>;
  /** Horizontal gap in design px. */
  gap?: number;
  /** Vertical gap in design px (defaults to gap). */
  rowGap?: number;
  style?: StyleProp<ViewStyle>;
};

/** Flex-wrap grid whose column count adapts to the screen size. */
export function ResponsiveGrid({ children, columns, gap = 0, rowGap, style }: ResponsiveGridProps) {
  const { s, select } = useResponsive();
  const cols = Math.max(1, select(columns));
  const g = s(gap);
  const rg = s(rowGap ?? gap);
  const items = Children.toArray(children);

  return (
    <View style={[styles.grid, { marginHorizontal: -g / 2, rowGap: rg }, style]}>
      {items.map((child, i) => (
        <View key={i} style={{ width: `${100 / cols}%`, paddingHorizontal: g / 2 }}>
          {child}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
});
