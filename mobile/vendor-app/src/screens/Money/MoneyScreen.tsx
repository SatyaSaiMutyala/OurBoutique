import { useCallback, useMemo, useState } from 'react';
import { colors, createStyles } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';
import { AppText } from '../../components/common';
import { FadeInUp } from '../../components/animations';
import { ResponsiveGrid, Screen } from '../../components/layout';
import { useSnackbar } from '../../components/feedback';
import { EarningsChart, SummaryStrip, TransactionRow, type SummaryItem } from '../../components/money';
import { useOrders, useProducts } from '../../store';
import { COMMISSION_RATE, monthlyEarnings } from '../../data/money';
import { partner } from '../../data/partner';
import { formatINR } from '../../utils/format';
import type { MainTabScreenProps } from '../../navigation/types';
import { Routes } from '../../navigation/routes';
import type { Transaction } from '../../types/models';
import { BalanceHeader } from './components/BalanceHeader';

/** The month the live wallet figures belong to (last bar of the chart). */
const CURRENT_MONTH = monthlyEarnings[monthlyEarnings.length - 1].month;

const bankShort = `${partner.bank.name.split(' ')[0]} ··${partner.bank.last4}`;

/** Design 17 · Money — balance, monthly earnings chart, summary and transactions. */
export default function MoneyScreen({ navigation }: MainTabScreenProps<'Money'>) {
  const styles = useStyles();
  const { select } = useResponsive();
  const { showSnackbar } = useSnackbar();
  const { wallet, transactions, withdraw, getOrder } = useOrders();

  const { getProductOrder } = useProducts();

  /** Earnings open their order ("#MB1011 · Sneha Reddy", or "#SO2036 …" for a dress) when it's on this device. */
  const openerOf = (t: Transaction) => {
    const orderId = t.kind === 'earning' ? /#((?:MB|SO)\d+)/.exec(t.title)?.[1] : undefined;
    if (!orderId) return undefined;
    if (getOrder(orderId)) return () => navigation.navigate(Routes.OrderDetails, { orderId });
    if (getProductOrder(orderId)) return () => navigation.navigate(Routes.ProductOrder, { orderId });
    return undefined;
  };
  const [selected, setSelected] = useState(CURRENT_MONTH);

  // The current month follows the live wallet so delivered orders show up immediately.
  const chartData = useMemo(
    () => monthlyEarnings.map(m => (m.month === CURRENT_MONTH ? { ...m, amount: wallet.monthEarnings } : m)),
    [wallet.monthEarnings],
  );

  const summary = useMemo<SummaryItem[]>(() => {
    const isCurrent = selected === CURRENT_MONTH;
    const earnings = chartData.find(m => m.month === selected)?.amount ?? 0;
    // Past months: commission is the platform cut of the order value (earning = 85% of it);
    // order count is estimated from the current month's average earning per order.
    const avgPerOrder = wallet.monthOrders > 0 ? wallet.monthEarnings / wallet.monthOrders : 0;
    const commission = isCurrent ? wallet.monthCommission : Math.round((earnings * COMMISSION_RATE) / (1 - COMMISSION_RATE));
    const orders = isCurrent ? wallet.monthOrders : avgPerOrder ? Math.round(earnings / avgPerOrder) : 0;
    return [
      { label: `${selected} earnings`, value: formatINR(earnings) },
      { label: 'Commission', value: formatINR(commission), color: 'accentDark' },
      { label: 'Orders', value: String(orders) },
    ];
  }, [selected, chartData, wallet]);

  const left = Math.max(0, wallet.withdrawalsPerWeek - wallet.withdrawalsThisWeek);
  const times = (n: number) => `${n} ${n === 1 ? 'time' : 'times'}`;

  const onWithdraw = useCallback(() => {
    const result = withdraw();
    if (!result.ok) {
      showSnackbar({
        message:
          result.reason === 'empty'
            ? 'No balance to withdraw yet'
            : `You can withdraw ${times(wallet.withdrawalsPerWeek)} a week · next from ${wallet.resetsOn}`,
        type: 'error',
      });
      return;
    }
    showSnackbar({
      message: `Withdrawal of ${formatINR(result.amount)} requested · reaches ${bankShort} in 1 day`,
      type: 'success',
    });
  }, [withdraw, showSnackbar, wallet.withdrawalsPerWeek, wallet.resetsOn]);

  const columns = select({ phone: 1, largeTablet: 2 });

  return (
    <Screen
      header={
        <BalanceHeader
          balance={formatINR(wallet.balance)}
          payoutLine={
            left > 0
              ? `${times(left)} left this week · to ${bankShort}`
              : `Weekly limit used · next from ${wallet.resetsOn}`
          }
          onWithdraw={onWithdraw}
        >
          <EarningsChart data={chartData} selected={selected} onSelect={setSelected} />
        </BalanceHeader>
      }
    >
      <FadeInUp index={1}>
        <SummaryStrip items={summary} />
      </FadeInUp>

      <FadeInUp index={2} style={styles.section}>
        <AppText size={16} weight="bold" style={styles.sectionTitle}>
          Transactions
        </AppText>
        {transactions.length === 0 ? (
          <AppText size={13} color="textMuted" style={styles.empty}>
            No transactions yet
          </AppText>
        ) : (
          <ResponsiveGrid columns={{ phone: 1, largeTablet: 2 }}>
            {transactions.map((t, i) => (
              <FadeInUp key={t.id} index={Math.min(4 + i, 9)}>
                <TransactionRow transaction={t} divider={i >= columns} onPress={openerOf(t)} />
              </FadeInUp>
            ))}
          </ResponsiveGrid>
        )}
      </FadeInUp>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  section: { marginTop: s(8), backgroundColor: colors.surface },
  sectionTitle: { paddingTop: s(14), paddingHorizontal: s(16), paddingBottom: s(4) },
  empty: { paddingHorizontal: s(16), paddingVertical: s(14) },
}));
