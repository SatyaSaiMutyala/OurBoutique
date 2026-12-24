import { View } from 'react-native';
import { brand, colors, createStyles } from '../../theme';
import { AppText } from '../common/AppText';
import { Icon } from '../common/Icon';

/** "★ 4.8 (1.2k reviews)". */
export function RatingLine({ rating, reviews, size = 15 }: { rating: number; reviews: string; size?: number }) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <Icon name="star" size={size + 3} color={brand.star} fill={brand.star} strokeWidth={1.2} />
      <AppText size={size} weight="bold" color={brand.text}>
        {rating.toFixed(1)}
      </AppText>
      <AppText size={size} color={brand.textMuted} numberOfLines={1} style={styles.shrink}>
        ({reviews} reviews)
      </AppText>
    </View>
  );
}

/** "📍 Jubilee Hills, Hyderabad". */
export function LocationLine({ children, size = 14.5 }: { children: string; size?: number }) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <Icon name="mapPin" size={size + 2} color={brand.magenta} fill={brand.magenta} strokeWidth={1.2} />
      <AppText size={size} color={brand.text} numberOfLines={1} style={styles.shrink}>
        {children}
      </AppText>
    </View>
  );
}

/** "🛡 Verified Tailor" — navy filled shield with a white check. */
export function VerifiedLine({ label = 'Verified Tailor', size = 14.5 }: { label?: string; size?: number }) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <Icon name="shieldCheck" size={size + 2} color={colors.white} fill={brand.verified} strokeWidth={2.2} />
      <AppText size={size} color={brand.text}>
        {label}
      </AppText>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: s(6) },
  shrink: { flexShrink: 1 },
}));
