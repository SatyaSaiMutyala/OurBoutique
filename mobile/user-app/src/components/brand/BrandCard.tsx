import { View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { brand, colors, createStyles } from '../../theme';

export type BrandCardProps = ViewProps & { tone?: 'lavender' | 'white' | 'pink'; style?: StyleProp<ViewStyle> };

/** Rounded card of the redesign: lavender (default) / white / pink, hairline border and a soft plum shadow. */
export function BrandCard({ tone = 'lavender', style, ...rest }: BrandCardProps) {
  const styles = useStyles();
  return <View style={[styles.card, styles[tone], style]} {...rest} />;
}

const useStyles = createStyles(({ s, shadows }) => ({
  card: { borderRadius: s(16), borderWidth: 1, borderColor: brand.cardBorder, ...shadows.brandCard },
  lavender: { backgroundColor: brand.lavenderCard },
  white: { backgroundColor: colors.surface },
  pink: { backgroundColor: brand.pinkCard },
}));
