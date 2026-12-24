import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, createStyles } from '../../../theme';
import { AppText, GradientView, PressableScale } from '../../../components/common';
import { FadeInUp, FadeIn } from '../../../components/animations';
import { ResponsiveContainer } from '../../../components/layout';

export type BalanceHeaderProps = {
  balance: string;
  payoutLine: string;
  onWithdraw: () => void;
  /** Chart rendered under the balance, inside the gradient. */
  children?: ReactNode;
};

/** Gradient money header: wallet balance · Withdraw · withdrawals left this week · earnings chart. */
export function BalanceHeader({ balance, payoutLine, onWithdraw, children }: BalanceHeaderProps) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  return (
    <GradientView gradient="partnerHero" style={{ paddingTop: insets.top + styles.topGap.height }}>
      <ResponsiveContainer>
        <FadeIn style={styles.balanceBlock}>
          <AppText size={13} color="white85">
            Wallet balance
          </AppText>
          <View style={styles.balanceRow}>
            <AppText size={36} weight="bold" color="white" numberOfLines={1} adjustsFontSizeToFit style={styles.balance}>
              {balance}
            </AppText>
            <PressableScale style={styles.withdraw} onPress={onWithdraw} accessibilityLabel="Withdraw">
              <AppText size={14} weight="bold" color="primary">
                Withdraw
              </AppText>
            </PressableScale>
          </View>
          <AppText size={12.5} color="white85" style={styles.payout} numberOfLines={1}>
            {payoutLine}
          </AppText>
        </FadeIn>
        <FadeInUp>{children}</FadeInUp>
      </ResponsiveContainer>
    </GradientView>
  );
}

const useStyles = createStyles(({ s }) => ({
  topGap: { height: s(4) },
  balanceBlock: { paddingHorizontal: s(16) },
  balanceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: s(12) },
  balance: { flexShrink: 1 },
  withdraw: { paddingVertical: s(9), paddingHorizontal: s(16), borderRadius: s(10), backgroundColor: colors.surface },
  payout: { marginTop: s(2) },
}));
