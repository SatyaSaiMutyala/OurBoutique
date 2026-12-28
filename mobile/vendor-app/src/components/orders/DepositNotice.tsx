import { useState } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText, Button, Icon } from '../common';
import { usePartner } from '../../store';
import { formatINR } from '../../utils';

type Props = { style?: StyleProp<ViewStyle> };

/**
 * "Pay your ₹2,000 security deposit" — shown while it's due (free bookings used up): until it's paid
 * new orders can't be accepted. Pays through Razorpay; nothing shows once it's paid or waived.
 */
export function DepositNotice({ style }: Props) {
  const styles = useStyles();
  const { depositDue, payDeposit } = usePartner();
  const [paying, setPaying] = useState(false);
  if (depositDue === null) return null;

  const pay = async () => {
    setPaying(true);
    await payDeposit();
    setPaying(false);
  };

  return (
    <View style={[styles.root, style]} accessibilityRole="summary">
      <View style={styles.row}>
        <Icon name="wallet" size={22} color={colors.warning} strokeWidth={2} />
        <View style={styles.text}>
          <AppText size={14} weight="bold" color={colors.warning}>
            {`Security deposit ${formatINR(depositDue)} due`}
          </AppText>
          <AppText size={12.5} color="textBody">
            Your free bookings are used up. Pay the deposit to accept new orders.
          </AppText>
        </View>
      </View>
      <Button title={`Pay ${formatINR(depositDue)}`} size="md" loading={paying} disabled={paying} onPress={pay} accessibilityLabel={`Pay the ${formatINR(depositDue)} security deposit`} />
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { backgroundColor: colors.warningTint, borderColor: colors.warningBorder, borderWidth: 1, borderRadius: s(12), padding: s(14), gap: s(12) },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: s(10) },
  text: { flex: 1, gap: s(2) },
}));
