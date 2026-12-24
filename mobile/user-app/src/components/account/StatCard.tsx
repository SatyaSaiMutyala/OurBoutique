import { View } from 'react-native';
import { brand, createStyles } from '../../theme';
import { AppText } from '../common';

export type StatCardProps = { value: string; label: string; tint?: string };

/** Soft lavender / pink stat tile ("₹125 · Total won") with a serif plum value. */
export function StatCard({ value, label, tint = brand.lavenderCard }: StatCardProps) {
  const styles = useStyles();
  return (
    <View accessible accessibilityLabel={`${label}: ${value}`} style={[styles.card, { backgroundColor: tint }]}>
      <AppText family="serif" size={21} lineHeight={28} weight="bold" color={brand.plum} align="center" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>
        {value}
      </AppText>
      <AppText size={12} color={brand.textMuted} align="center" numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  card: { flex: 1, minWidth: 0, paddingVertical: s(12), paddingHorizontal: s(10), borderRadius: s(14), borderWidth: 1, borderColor: brand.cardBorder },
}));
