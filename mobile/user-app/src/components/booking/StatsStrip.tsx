import { View, type StyleProp, type ViewStyle } from 'react-native';
import { AppText, Icon, type IconName } from '../common';
import { ResponsiveContainer } from '../layout';
import { colors, createStyles, type ColorToken } from '../../theme';

export type StatItem = {
  value: string;
  label: string;
  /** Optional filled icon after the value (e.g. star after the rating). */
  icon?: IconName;
  iconColor?: ColorToken;
};

export type StatsStripProps = { stats: StatItem[]; style?: StyleProp<ViewStyle> };

/** Full-bleed white row of equal stat cells separated by hairlines (rating · distance · delivery · visit). */
export function StatsStrip({ stats, style }: StatsStripProps) {
  const styles = useStyles();
  return (
    <View style={[styles.bar, style]}>
      <ResponsiveContainer style={styles.row}>
        {stats.map((stat, i) => (
          <View key={stat.label} style={[styles.cell, i > 0 && styles.divider]}>
            <View style={styles.valueRow}>
              <AppText size={15} weight="bold" numberOfLines={1}>
                {stat.value}
              </AppText>
              {stat.icon ? (
                <Icon
                  name={stat.icon}
                  size={13}
                  color={stat.iconColor ?? 'star'}
                  fill={stat.iconColor ?? 'star'}
                  strokeWidth={1}
                />
              ) : null}
            </View>
            <AppText size={11.5} color="textMuted" numberOfLines={1}>
              {stat.label}
            </AppText>
          </View>
        ))}
      </ResponsiveContainer>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  bar: { backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border },
  row: { flexDirection: 'row' },
  cell: { flex: 1, alignItems: 'center', paddingVertical: s(12) },
  divider: { borderLeftWidth: 1, borderLeftColor: colors.border },
  valueRow: { flexDirection: 'row', alignItems: 'center', gap: s(3) },
}));
