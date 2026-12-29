import { useCallback, useEffect, useMemo, useState } from 'react';
import { colors, createStyles } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';
import { AppText, Button } from '../../components/common';
import { FadeInUp } from '../../components/animations';
import { ResponsiveGrid, Screen } from '../../components/layout';
import { TransactionRowsSkeleton, useSnackbar } from '../../components/feedback';
import { EarningsChart, SummaryStrip, TransactionRow, type SummaryItem } from '../../components/money';
import { useOrders, useProducts, useWalletHistory } from '../../store';
import { formatINR } from '../../utils/format';
import { bankLine } from '../../utils/walletView';
import type { MainTabScreenProps } from '../../navigation/types';
import { Routes } from '../../navigation/routes';
import type { Transaction } from '../../types/models';
import { BalanceHeader } from './components/BalanceHeader';

const times = (n: number) => `${n} ${n === 1 ? 'time' : 'times'}`;

/** Design 17 · Money — balance, monthly earnings chart, summary and transactions. */
export default function MoneyScreen({ navigation }: MainTabScreenProps<'Money'>) {
  const styles = useStyles();
  const { select } = useResponsive();
  const { showSnackbar } = useSnackbar();
  const { wallet, walletLoading, withdraw, getOrder } = useOrders();
  const history = useWalletHistory();
  const { transactions } = history;

  const { getProductOrder } = useProducts();

  /** Earnings open their order ("#MB1011 · Sneha Reddy", or "#SO2036 …" for a dress) when it's on this device. */
  const openerOf = (t: Transaction) => {
    const orderId = t.kind === 'earning' ? /#((?:MB|SO)\d+)/.exec(t.title)?.[1] : undefined;
    if (!orderId) return undefined;
    if (getOrder(orderId)) return () => navigation.navigate(Routes.OrderDetails, { orderId });
    if (getProductOrder(orderId)) return () => navigation.navigate(Routes.ProductOrder, { orderId });
    return undefined;
  };

  // The chart follows the wallet: the last bar is this month.
  const chartData = useMemo(() => wallet.months.map(m => ({ month: m.month, amount: m.amount })), [wallet.months]);
  const currentMonth = wallet.months[wallet.months.length - 1]?.month ?? '';
  const [picked, setPicked] = useState<string | null>(null);
  const selected = picked && wallet.months.some(m => m.month === picked) ? picked : currentMonth;
  useEffect(() => setPicked(null), [currentMonth]);

  const summary = useMemo<SummaryItem[]>(() => {
    const m = wallet.months.find(x => x.month === selected);
    return [
      { label: selected ? `${selected} earnings` : 'Earnings', value: formatINR(m?.amount ?? 0) },
      { label: 'Commission', value: formatINR(m?.commission ?? 0), color: 'accentDark' },
      { label: 'Orders', value: String(m?.orders ?? 0) },
    ];
  }, [selected, wallet.months]);

  const left = Math.max(0, wallet.withdrawalsPerWeek - wallet.withdrawalsThisWeek);
  const bank = bankLine(wallet.bank);

  const { reload } = history;
  const onWithdraw = useCallback(async () => {
    const result = await withdraw();
    showSnackbar({ message: result.message, type: result.ok ? 'success' : 'error' });
    if (!result.ok && result.reason === 'noBank') navigation.navigate(Routes.BankAccount);
    if (result.ok) reload();
  }, [withdraw, showSnackbar, navigation, reload]);

  const payoutLine = !wallet.bank
    ? 'Add your bank account to withdraw'
    : wallet.processing > 0
      ? `${formatINR(wallet.processing)} on its way to ${bank} · ${left > 0 ? `${times(left)} left this week` : 'weekly limit used'}`
      : left > 0
        ? `${times(left)} left this week · to ${bank}`
        : `Weekly limit used · next from ${wallet.resetsOn}`;

  const columns = select({ phone: 1, largeTablet: 2 });

  return (
    <Screen
      header={
        <BalanceHeader
          balance={wallet.balance < 0 ? `−${formatINR(-wallet.balance)}` : formatINR(wallet.balance)}
          payoutLine={payoutLine}
          onWithdraw={onWithdraw}
          loading={walletLoading}
        >
          <EarningsChart data={chartData} selected={selected} onSelect={setPicked} loading={walletLoading} />
        </BalanceHeader>
      }
    >
      <FadeInUp index={1}>
        <SummaryStrip items={summary} loading={walletLoading} />
      </FadeInUp>

      <FadeInUp index={2} style={styles.section}>
        <AppText size={16} weight="bold" style={styles.sectionTitle}>
          Transactions
        </AppText>
        {history.loading ? (
          <TransactionRowsSkeleton count={4} />
        ) : transactions.length === 0 ? (
          <AppText size={13} color="textMuted" style={styles.empty}>
            No transactions yet · your earnings show here once an order is delivered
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
        {history.hasMore ? <Button title="Show more" variant="ghost" size="sm" loading={history.loadingMore} onPress={history.loadMore} style={styles.more} /> : null}
      </FadeInUp>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  section: { marginTop: s(8), backgroundColor: colors.surface },
  sectionTitle: { paddingTop: s(14), paddingHorizontal: s(16), paddingBottom: s(4) },
  empty: { paddingHorizontal: s(16), paddingVertical: s(14) },
  more: { marginVertical: s(8), alignSelf: 'center' },
}));
