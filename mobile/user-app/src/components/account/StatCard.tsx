import { View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText } from '../common';

/** Design: caption at opacity .85 on the gradient header. */
const WHITE_85 = colors.white85;

export type StatCardProps = {
  value: string;
  label: string;
  style?: StyleProp<ViewStyle>;
};

/** Translucent stat tile used inside gradient headers ("₹125 · Total won"). */
export function StatCard({ value, label, style }: StatCardProps) {
  const styles = useStyles();
  return (
    <View style={[styles.card, style]} accessible accessibilityLabel={`${label}: ${value}`}>
      <AppText size={22} weight="bold" color="white" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>
        {value}
      </AppText>
      <AppText size={12} color={WHITE_85} numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  card: { flex: 1, minWidth: 0, padding: s(12), borderRadius: s(14), backgroundColor: colors.overlayLight },
}));
