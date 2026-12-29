import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, createStyles } from '../../../theme';
import { AppText, GradientView, PressableScale } from '../../../components/common';
import { FadeInUp, FadeIn } from '../../../components/animations';
import { ResponsiveContainer } from '../../../components/layout';
import { Shimmer } from '../../../components/feedback';

export type BalanceHeaderProps = {
  balance: string;
  payoutLine: string;
  onWithdraw: () => void;
  /** The wallet is loading for the first time: shimmer for the balance and the payout line. */
  loading?: boolean;
  /** Chart rendered under the balance, inside the gradient. */
  children?: ReactNode;
};

/** Gradient money header: wallet balance · Withdraw · withdrawals left this week · earnings chart. */
export function BalanceHeader({ balance, payoutLine, onWithdraw, loading, children }: BalanceHeaderProps) {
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
            {loading ? (
              <Shimmer w={150} h={36} onDark style={styles.balanceLoading}/>
            ) : (
              <AppText size={36} weight="bold" color="white" numberOfLines={1} adjustsFontSizeToFit style={styles.balance}>
                {balance}
              </AppText>
            )}
            <PressableScale style={styles.withdraw} onPress={onWithdraw} accessibilityLabel="Withdraw">
              <AppText size={14} weight="bold" color="primary">
                Withdraw
              </AppText>
            </PressableScale>
          </View>
          {loading ? (
            <Shimmer w={220} h={12} onDark style={styles.payoutLoading} />
          ) : (
            <AppText size={12.5} color="white85" style={styles.payout} numberOfLines={1}>
              {payoutLine}
            </AppText>
          )}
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
  balanceLoading: { marginVertical: s(5) },
  payoutLoading: { marginTop: s(5), marginBottom: s(2) },
}));
