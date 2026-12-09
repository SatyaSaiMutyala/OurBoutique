import { View } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText } from './AppText';

/** Green "4.8 ★" badge used on boutique listings. */
export function RatingBadge({ rating }: { rating: number }) {
  const styles = useStyles();
  return (
    <View style={styles.base}>
      <AppText size={12} weight="bold" color="white">
        {rating.toFixed(1)} ★
      </AppText>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  base: { backgroundColor: colors.success, borderRadius: s(6), paddingHorizontal: s(6), paddingVertical: s(1.5) },
}));
