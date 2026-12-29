import { View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, createStyles, type ColorToken } from '../../theme';
import { AppText } from '../common';
import { Shimmer } from '../feedback/Shimmer';

export type SummaryItem = { label: string; value: string; color?: ColorToken };

/** White strip of label/value cells split by hairlines (design 17 · "Dec earnings | Commission | Orders"). */
/** `loading`: the values aren't known yet — a shimmer in their place instead of ₹0. */
export function SummaryStrip({ items, loading, style }: { items: SummaryItem[]; loading?: boolean; style?: StyleProp<ViewStyle> }) {
  const styles = useStyles();
  return (
    <View style={[styles.strip, style]}>
      {items.map((item, i) => (
        <View key={item.label} style={[styles.cell, i > 0 && styles.divider]} accessible accessibilityLabel={loading ? `${item.label} loading` : `${item.label} ${item.value}`}>
          <AppText size={12} color="textMuted" numberOfLines={1}>
            {item.label}
          </AppText>
          {loading ? (
            <Shimmer w={64} h={18} style={styles.value} />
          ) : (
            <AppText size={18} weight="bold" color={item.color ?? 'text'} numberOfLines={1}>
              {item.value}
            </AppText>
          )}
        </View>
      ))}
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  strip: { flexDirection: 'row', backgroundColor: colors.surface },
  cell: { flex: 1, paddingVertical: s(14), paddingHorizontal: s(16) },
  divider: { borderLeftWidth: 1, borderLeftColor: colors.border },
  value: { marginVertical: s(2.5) },
}));
