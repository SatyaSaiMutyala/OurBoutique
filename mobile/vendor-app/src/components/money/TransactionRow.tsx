import { View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText, IconTile, PressableScale } from '../common';
import { formatINR } from '../../utils/format';
import type { Transaction } from '../../types/models';

export type TransactionRowProps = {
  transaction: Transaction;
  /** Hairline divider above the row. */
  divider?: boolean;
  /** Opens the order behind an earning (omit for payouts / orders not on this device). */
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

/** "+₹1,275" / "−₹9,850" — the design uses a real minus sign (U+2212). */
export function formatSignedINR(amount: number) {
  return `${amount < 0 ? '−' : '+'}${formatINR(Math.abs(amount))}`;
}

/** Wallet transaction row: green download tile for earnings, blue bank tile for payouts. */
export function TransactionRow({ transaction, divider, onPress, style }: TransactionRowProps) {
  const styles = useStyles();
  const isPayout = transaction.kind === 'payout';
  const amount = formatSignedINR(transaction.amount);

  const label = `${transaction.title}, ${transaction.subtitle}, ${amount}`;
  const content = (
    <>
      <IconTile
        icon={isPayout ? 'bank' : 'download'}
        size={44}
        radius={14}
        iconSize={22}
        tint={isPayout ? 'blueTint' : 'successTint'}
        iconColor={isPayout ? 'blueText' : 'success'}
      />
      <View style={styles.text}>
        <AppText size={15} weight="semibold" numberOfLines={1}>
          {transaction.title}
        </AppText>
        <AppText size={12.5} color="textMuted" numberOfLines={1} style={styles.subtitle}>
          {transaction.subtitle}
        </AppText>
      </View>
      <AppText size={16} weight="bold" color={isPayout ? 'text' : 'success'}>
        {amount}
      </AppText>
    </>
  );

  if (onPress) {
    return (
      <PressableScale onPress={onPress} activeScale={0.99} accessibilityLabel={label} style={[styles.row, divider && styles.divider, style]}>
        {content}
      </PressableScale>
    );
  }
  return (
    <View style={[styles.row, divider && styles.divider, style]} accessible accessibilityLabel={label}>
      {content}
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(14),
    paddingVertical: s(12),
    paddingHorizontal: s(16),
    backgroundColor: colors.surface,
  },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  text: { flex: 1, minWidth: 0 },
  subtitle: { marginTop: s(2) },
}));
