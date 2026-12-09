import { View } from 'react-native';
import { AppText, Icon } from '../../../components/common';
import { FadeInUp } from '../../../components/animations';
import { colors, createStyles } from '../../../theme';
import { formatINR } from '../../../utils/format';

type Props = { amount: number; paidAt?: string };

/**
 * Replaces the design's "Collect balance ₹1,035 · UPI QR" band: the customer already paid the
 * full order amount in their app after measurements, so nothing is collected at delivery.
 */
export function PaidCard({ amount, paidAt }: Props) {
  const styles = useStyles();
  return (
    <FadeInUp index={1} style={styles.band}>
      <View style={styles.tile}>
        <Icon name="shieldCheck" size={44} color="success" strokeWidth={1.8} />
      </View>
      <View style={styles.text} accessible accessibilityLabel={`Payment ${formatINR(amount)}, paid in app after measurements`}>
        <AppText size={13} color="textMuted">
          Payment
        </AppText>
        <AppText size={30} weight="bold">
          {formatINR(amount)}
        </AppText>
        <AppText size={12.5} weight="semibold" color="success">
          Paid in app after measurements ✓
        </AppText>
        {paidAt ? (
          <AppText size={12} color="textMuted" style={styles.paidAt}>
            {paidAt} · nothing to collect
          </AppText>
        ) : null}
      </View>
    </FadeInUp>
  );
}

const useStyles = createStyles(({ s }) => ({
  band: { marginTop: s(8), flexDirection: 'row', alignItems: 'center', gap: s(16), padding: s(16), backgroundColor: colors.surface },
  tile: {
    width: s(80),
    height: s(80),
    borderRadius: s(12),
    backgroundColor: colors.successTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1 },
  paidAt: { marginTop: s(2) },
}));
