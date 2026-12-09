import { View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText } from '../common';
import type { StoreStat } from '../../data/store';

/** Centred stat cells split by hairlines (design 18 · "4.8★ | 1,240 | 98% | 12 min"). */
export function StoreStats({ stats, style }: { stats: StoreStat[]; style?: StyleProp<ViewStyle> }) {
  const styles = useStyles();
  return (
    <View style={[styles.strip, style]}>
      {stats.map((stat, i) => (
        <View key={stat.label} style={[styles.cell, i > 0 && styles.divider]} accessible accessibilityLabel={`${stat.value} ${stat.label}`}>
          <AppText size={18} weight="bold" color="primaryDark" numberOfLines={1}>
            {stat.value}
          </AppText>
          <AppText size={11.5} color="textMuted" numberOfLines={1}>
            {stat.label}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  strip: { flexDirection: 'row', backgroundColor: colors.surface },
  cell: { flex: 1, alignItems: 'center', paddingVertical: s(14) },
  divider: { borderLeftWidth: 1, borderLeftColor: colors.border },
}));
