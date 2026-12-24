import { View, type ImageSourcePropType } from 'react-native';
import { brand, brandGradients, colors, createStyles } from '../../theme';
import { TagChip } from '../brand';
import { AppText, Avatar, GradientView } from '../common';

type Props = { avatar: ImageSourcePropType; payee: string; amount: string; note: string };

/** Pink amount card: boutique photo · "Paying …" · big serif amount · note tag. */
export function PaymentAmountCard({ avatar, payee, amount, note }: Props) {
  const styles = useStyles();
  return (
    <View style={styles.shadow}>
      <GradientView gradient={brandGradients.heroPink} style={styles.card}>
        <Avatar source={avatar} size={58} borderColor={colors.white} borderWidth={3} />
        <AppText size={14} color={brand.textMuted} align="center" style={styles.payee}>
          {`Paying ${payee}`}
        </AppText>
        <AppText family="serif" size={40} weight="bold" color={brand.heading} letterSpacing={-0.5} lineHeight={48}>
          {amount}
        </AppText>
        <TagChip label={note} />
      </GradientView>
    </View>
  );
}

const useStyles = createStyles(({ s, shadows }) => ({
  shadow: { borderRadius: s(18), ...shadows.brandCard },
  card: {
    alignItems: 'center',
    gap: s(4),
    borderRadius: s(18),
    borderWidth: 1,
    borderColor: brand.cardBorder,
    paddingTop: s(20),
    paddingHorizontal: s(16),
    paddingBottom: s(18),
  },
  payee: { marginTop: s(6) },
}));
