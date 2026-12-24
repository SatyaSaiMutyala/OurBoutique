import { View } from 'react-native';
import { BrandCard } from '../../../components/brand';
import { AppText, Icon, type IconName } from '../../../components/common';
import { brand, createStyles } from '../../../theme';

export type StatItem = { value: string; label: string; icon?: IconName };

/** Lavender card of equal stat cells separated by hairlines (rating · distance · delivery · home visit). */
export function StatsStrip({ stats }: { stats: StatItem[] }) {
  const styles = useStyles();
  return (
    <BrandCard style={styles.card}>
      {stats.map((stat, i) => (
        <View key={stat.label} style={[styles.cell, i > 0 && styles.divider]}>
          <View style={styles.value}>
            <AppText size={15} weight="bold" color={brand.heading} numberOfLines={1} maxFontSizeMultiplier={1.1}>
              {stat.value}
            </AppText>
            {stat.icon ? <Icon name={stat.icon} size={13} color={brand.star} fill={brand.star} strokeWidth={1} /> : null}
          </View>
          <AppText size={11.5} color={brand.textMuted} numberOfLines={1} maxFontSizeMultiplier={1.1}>
            {stat.label}
          </AppText>
        </View>
      ))}
    </BrandCard>
  );
}

const useStyles = createStyles(({ s }) => ({
  card: { flexDirection: 'row', marginTop: s(14), borderRadius: s(14) },
  cell: { flex: 1, minWidth: 0, alignItems: 'center', paddingVertical: s(10), paddingHorizontal: s(2) },
  divider: { borderLeftWidth: 1, borderLeftColor: brand.cardBorder },
  value: { flexDirection: 'row', alignItems: 'center', gap: s(3) },
}));
