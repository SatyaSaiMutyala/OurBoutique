import { View } from 'react-native';
import { AppText, Icon } from '../../../components/common';
import { FadeInUp } from '../../../components/animations';
import { ADVANCE_PCT } from '../../../contract';
import { colors, createStyles } from '../../../theme';
import { formatINR } from '../../../utils/format';

type Props = { advance: number; balance: number; paidAt?: string };

/**
 * The design's "Collect balance · UPI QR" band: the advance was paid in the app after
 * measurements; the balance is paid now (online in the app, or cash — picked below).
 */
export function PaidCard({ advance, balance, paidAt }: Props) {
  const styles = useStyles();
  return (
    <FadeInUp index={1} style={styles.band}>
      <View style={styles.tile}>
        <Icon name="rupee" size={40} color="primary" strokeWidth={1.8} />
      </View>
      <View
        style={styles.text}
        accessible
        accessibilityLabel={`Balance ${formatINR(balance)} to be paid at delivery. Advance ${formatINR(advance)} already paid in app`}
      >
        <AppText size={13} color="textMuted">
          Balance at delivery
        </AppText>
        <AppText size={30} weight="bold">
          {formatINR(balance)}
        </AppText>
        <AppText size={12.5} weight="semibold" color="success">
          {`${ADVANCE_PCT}% advance ${formatINR(advance)} paid in app ✓`}
        </AppText>
        {paidAt ? (
          <AppText size={12} color="textMuted" style={styles.paidAt}>
            {paidAt}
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
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1 },
  paidAt: { marginTop: s(2) },
}));
