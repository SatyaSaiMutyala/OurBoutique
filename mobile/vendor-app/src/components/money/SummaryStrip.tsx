import { View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, createStyles, type ColorToken } from '../../theme';
import { AppText } from '../common';

export type SummaryItem = { label: string; value: string; color?: ColorToken };

/** White strip of label/value cells split by hairlines (design 17 · "Dec earnings | Commission | Orders"). */
export function SummaryStrip({ items, style }: { items: SummaryItem[]; style?: StyleProp<ViewStyle> }) {
  const styles = useStyles();
  return (
    <View style={[styles.strip, style]}>
      {items.map((item, i) => (
        <View key={item.label} style={[styles.cell, i > 0 && styles.divider]} accessible accessibilityLabel={`${item.label} ${item.value}`}>
          <AppText size={12} color="textMuted" numberOfLines={1}>
            {item.label}
          </AppText>
          <AppText size={18} weight="bold" color={item.color ?? 'text'} numberOfLines={1}>
            {item.value}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  strip: { flexDirection: 'row', backgroundColor: colors.surface },
  cell: { flex: 1, paddingVertical: s(14), paddingHorizontal: s(16) },
  divider: { borderLeftWidth: 1, borderLeftColor: colors.border },
}));
