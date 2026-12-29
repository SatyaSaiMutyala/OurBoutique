import { View } from 'react-native';
import { brand, createStyles } from '../../theme';
import { AppText } from '../common';
import { Shimmer } from '../feedback/Shimmer';

export type StatCardProps = {
  value: string;
  label: string;
  tint?: string;
  /** Shimmer in place of the value while it loads. */
  loading?: boolean;
};

/** Soft lavender / pink stat tile ("₹125 · Total won") with a serif plum value. */
export function StatCard({ value, label, tint = brand.lavenderCard, loading }: StatCardProps) {
  const styles = useStyles();
  return (
    <View accessible accessibilityLabel={loading ? `${label}: loading` : `${label}: ${value}`} style={[styles.card, { backgroundColor: tint }]}>
      {loading ? (
        <Shimmer w="60%" h={20} r={6} style={styles.value} />
      ) : (
        <AppText family="serif" size={21} lineHeight={28} weight="bold" color={brand.plum} align="center" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>
          {value}
        </AppText>
      )}
      <AppText size={12} color={brand.textMuted} align="center" numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  value: { alignSelf: 'center', marginVertical: s(4) },
  card: { flex: 1, minWidth: 0, paddingVertical: s(12), paddingHorizontal: s(10), borderRadius: s(14), borderWidth: 1, borderColor: brand.cardBorder },
}));
