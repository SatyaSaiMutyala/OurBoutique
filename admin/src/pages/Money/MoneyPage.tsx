import { Box, Grid, Stack, Tab, Tabs, Typography } from '@mui/material';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { DataTable, HelpNote, ListToolbar, PageHeader, SectionCard, StatCard, StatusChip, type Column } from '../../components/common';
import {
  useCommissionReportQuery,
  useListPaymentsQuery,
  useListWalletsQuery,
  useMoneySummaryQuery,
  usePaymentSummaryQuery,
  type CommissionRow,
  type WalletRow,
} from '../../api';
import { GATEWAY_LABEL } from '../../components/money/paymentLabels';
import { PaymentStatusChip, RefundButton } from '../../components/money/payments';
import { WithdrawalsTable } from '../../components/money/WithdrawalsTable';
import type { PaymentView } from '../../contract';
import { useListParams } from '../../hooks/useListParams';
import { useAppSelector } from '../../store/hooks';
import { colors } from '../../theme';
import { dateTimeLabel, inr } from '../../utils/format';

const TABS = ['overview', 'payments', 'withdrawals', 'wallets', 'commission'] as const;
type TabId = (typeof TABS)[number];
const TAB_LABEL: Record<TabId, string> = { overview: 'Overview', payments: 'Payments', withdrawals: 'Withdrawals', wallets: 'Boutique wallets', commission: 'Commission' };

function Overview() {
  const state = useAppSelector(s => s);
  const live = usePaymentSummaryQuery(undefined, { refetchOnMountOrArgChange: 30 });
  const wallet = useMoneySummaryQuery(undefined, { refetchOnMountOrArgChange: 30 });
  const p = live.data;
  const w = wallet.data;
  const s = state.settings;
  const loading = !p && live.isFetching;
  const walletLoading = !w && wallet.isFetching;
  // Tailoring commission is live; ready-made dresses are still sample data (Phase 7).
  const commission = (w?.commission ?? 0) + (w?.dressCommission ?? 0);
  const refundHint = p
    ? [p.refundsPending ? `${inr(p.refundsPending)} on its way` : 'Sent back to customers', p.refundsFailed ? `${p.refundsFailed} failed — see Payments` : ''].filter(Boolean).join(' · ')
    : 'Sent back to customers';
  return (
    <Stack spacing={2.5}>
      {p?.gateway === 'test' && (
        <HelpNote>Payments are in test mode: customers pay with test payments and no money moves. Add the Razorpay keys on the server to take real payments.</HelpNote>
      )}
      <Grid container spacing={2}>
        {([
          ['Collected online', loading, inr(p?.online ?? 0), p ? `${p.onlineCount} payment${p.onlineCount === 1 ? '' : 's'} in the app` : 'Paid in the app by customers', colors.info],
          ['Refunded', loading, inr(p?.refunded ?? 0), refundHint, colors.danger],
          ['Cash collected', loading, inr(p?.cash ?? 0), 'Kept by boutiques at delivery', colors.orange],
          ['Our commission', walletLoading, inr(commission), `Tailoring ${inr(w?.commission ?? 0)} · Dresses ${inr(w?.dressCommission ?? 0)}`, colors.success],
          ['In boutique wallets', walletLoading, inr(w?.wallets ?? 0), w?.owedByBoutiques ? `We owe this to boutiques · they owe us ${inr(w.owedByBoutiques)} (cash kept)` : 'We owe this to boutiques', colors.plum],
          ['Withdrawals to pay', walletLoading, inr(w?.withdrawalsToPay ?? 0), w ? `${w.withdrawalsToPayCount} waiting · ${inr(w.paidOut)} paid so far` : 'Boutiques asking for their wallet', colors.magenta],
        ] as const).map(([label, busy, value, hint, accent]) => (
          <Grid key={label} size={{ xs: 12, sm: 6, md: 4 }}>
            <StatCard label={label} value={value} hint={hint} accent={accent} loading={busy} />
          </Grid>
        ))}
      </Grid>
      <SectionCard title="How money moves">
        <Stack spacing={1.25}>
          {[
            `Tailoring: the customer pays ${s.advancePct}% in the app after the measurements, and the rest at delivery — online${s.cashOnDelivery ? ' or in cash to the boutique / delivery partner' : ''}. Online payments go through Razorpay.`,
            `On delivery we keep ${s.commissionPct}% of the order value and add the rest to the boutique’s wallet. If the balance was paid in cash, the boutique already has that cash, so only the remainder goes to the wallet.`,
            'Dresses: the customer pays the boutique’s price plus that boutique’s commission %. On delivery the boutique’s wallet gets its own price.',
            `Boutiques withdraw their wallet to their bank up to ${s.withdrawalsPerWeek} time${s.withdrawalsPerWeek === 1 ? '' : 's'} a week. Pay each request from the Withdrawals tab and note the bank reference.`,
          ].map((t, i) => (
            <Stack key={i} direction="row" spacing={1.5}>
              <Box sx={{ width: 24, height: 24, borderRadius: '50%', bgcolor: colors.pink, color: colors.plum, fontWeight: 800, fontSize: 13, display: 'grid', placeItems: 'center', flexShrink: 0 }}>{i + 1}</Box>
              <Typography variant="body2">{t}</Typography>
            </Stack>
          ))}
        </Stack>
      </SectionCard>
    </Stack>
  );
}

const PART_CHIP: Record<PaymentView['part'], [string, 'blue' | 'violet' | 'plum']> = {
  advance: ['Advance', 'blue'],
  balance: ['Balance at delivery', 'violet'],
  deposit: ['Security deposit', 'plum'],
  dress: ['Dress order', 'blue'],
};

function Payments() {
  const list = useListParams(['part', 'method', 'status']);
  const { params } = list;
  const { part, method, status } = params.filters;
  const payments = useListPaymentsQuery(
    { search: params.search, part, method, status, from: params.from, to: params.to, page: params.page, limit: params.limit },
    { refetchOnMountOrArgChange: true },
  );
  const rows = payments.data?.items ?? [];
  const columns: Column<PaymentView>[] = [
    { key: 'order', label: 'Order', render: p => (p.orderId ? <Link to={`/orders/${p.orderId}`}>{p.orderId}</Link> : p.dressOrderId ? <Link to={`/dress-orders/${p.dressOrderId}`}>{p.dressOrderId}</Link> : '–') },
    { key: 'customer', label: 'Customer', render: p => p.customer?.name ?? '–' },
    { key: 'boutique', label: 'Boutique', render: p => (p.boutique ? <Link to={`/boutiques/${p.boutique.id}`}>{p.boutique.name}</Link> : '–') },
    { key: 'kind', label: 'For', render: p => <StatusChip label={PART_CHIP[p.part][0]} tone={PART_CHIP[p.part][1]} /> },
    { key: 'method', label: 'Method', render: p => <Stack><span>{p.method ?? '–'}</span><Typography variant="caption" color="text.secondary">{GATEWAY_LABEL[p.gateway]}</Typography></Stack> },
    {
      key: 'amount',
      label: 'Amount',
      align: 'right',
      render: p => (
        <Stack sx={{ alignItems: 'flex-end' }}>
          <b>{inr(p.amount)}</b>
          {p.refunded > 0 && <Typography variant="caption" sx={{ color: colors.danger }}>−{inr(p.refunded)} refunded</Typography>}
        </Stack>
      ),
    },
    { key: 'status', label: 'Status', render: p => <PaymentStatusChip p={p} /> },
    { key: 'on', label: 'When', render: p => dateTimeLabel(p.paidAt ?? p.createdAt) },
    { key: 'actions', label: '', align: 'right', render: p => <RefundButton payment={p} /> },
  ];
  return (
    <>
      <ListToolbar
        {...list}
        total={payments.data?.meta.total ?? 0}
        noun="payments"
        searchPlaceholder="Search order no., customer, boutique, Razorpay id…"
        dates
        filters={[
          { name: 'part', label: 'For', options: [{ value: 'advance', label: 'Advance' }, { value: 'balance', label: 'Balance at delivery' }, { value: 'deposit', label: 'Security deposit' }, { value: 'dress', label: 'Dress orders' }] },
          { name: 'method', label: 'Method', options: [{ value: 'online', label: 'Online' }, { value: 'cash', label: 'Cash' }] },
          { name: 'status', label: 'Status', options: [{ value: 'paid', label: 'Paid' }, { value: 'refunded', label: 'Refunded' }, { value: 'failed', label: 'Failed' }, { value: 'created', label: 'Checkout opened' }] },
        ]}
      />
      <DataTable
        columns={columns}
        rows={rows}
        rowKey={p => p.id}
        total={payments.data?.meta.total ?? 0}
        page={params.page}
        limit={params.limit}
        onPage={page => list.set({ page })}
        onLimit={limit => list.set({ limit })}
        empty={list.active ? 'No payments match. Try a different search.' : 'No payments yet. They appear here when customers pay.'}
        loading={payments.isFetching && !payments.currentData}
      />
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>Paid on this page: {inr(rows.filter(p => p.status === 'paid').reduce((t, p) => t + p.amount - p.refunded, 0))} (after refunds)</Typography>
    </>
  );
}

function Withdrawals() {
  return (
    <>
      <HelpNote>The amount left the boutique’s wallet when they asked. Pay it to their bank, then enter the bank reference (UTR). Rejecting puts the amount back in their wallet.</HelpNote>
      <WithdrawalsTable />
    </>
  );
}

function Wallets() {
  const navigate = useNavigate();
  const limit = useAppSelector(s => s.settings.withdrawalsPerWeek);
  const list = useListParams(['balance']);
  const { params } = list;
  const res = useListWalletsQuery({ search: params.search, balance: params.filters.balance, page: params.page, limit: params.limit }, { refetchOnMountOrArgChange: true });
  const signed = (n: number) => (n < 0 ? `−${inr(-n)}` : inr(n));
  const columns: Column<WalletRow>[] = [
    { key: 'name', label: 'Boutique', render: w => <Stack><b>{w.boutique.name}</b><Typography variant="caption" color="text.secondary">{w.boutique.ownerName} · {w.boutique.area}</Typography></Stack> },
    { key: 'wallet', label: 'Wallet balance', align: 'right', render: w => <b style={w.balance < 0 ? { color: colors.danger } : undefined}>{signed(w.balance)}</b> },
    { key: 'processing', label: 'Being paid', align: 'right', render: w => (w.processing ? inr(w.processing) : '–') },
    { key: 'week', label: 'Withdrawals this week', align: 'right', render: w => `${w.withdrawalsThisWeek} of ${limit}` },
    { key: 'bank', label: 'Bank', render: w => (w.bank ? `${w.bank.name} ••${w.bank.account.slice(-4)}` : 'Not added') },
  ];
  return (
    <>
      <ListToolbar
        {...list}
        total={res.data?.meta.total ?? 0}
        noun="boutiques"
        searchPlaceholder="Search boutique, owner, area…"
        filters={[{ name: 'balance', label: 'Balance', options: [{ value: 'owed', label: 'Money in the wallet' }, { value: 'negative', label: 'Owes us (cash kept)' }, { value: 'zero', label: 'Empty' }] }]}
      />
      <DataTable
        columns={columns}
        rows={res.data?.items ?? []}
        rowKey={w => w.boutique.id}
        total={res.data?.meta.total ?? 0}
        page={params.page}
        limit={params.limit}
        onPage={page => list.set({ page })}
        onLimit={l => list.set({ limit: l })}
        onRowClick={w => navigate(`/boutiques/${w.boutique.id}?tab=money`)}
        empty={list.active ? 'No boutiques match.' : 'No approved boutiques yet.'}
        loading={res.isFetching && !res.currentData}
      />
    </>
  );
}

function Commission() {
  const list = useListParams(['free']);
  const { params } = list;
  const args = { search: params.search, free: params.filters.free, from: params.from, to: params.to };
  const res = useCommissionReportQuery({ ...args, page: params.page, limit: params.limit }, { refetchOnMountOrArgChange: true });
  const total = useMoneySummaryQuery({ from: params.from, to: params.to }, { refetchOnMountOrArgChange: true });
  const columns: Column<CommissionRow>[] = [
    { key: 'order', label: 'Order', render: o => <Link to={`/orders/${o.orderId}`}>{o.orderId}</Link> },
    { key: 'boutique', label: 'Boutique', render: o => <Link to={`/boutiques/${o.boutique.id}?tab=money`}>{o.boutique.name}</Link> },
    { key: 'customer', label: 'Customer', render: o => o.customer.name },
    { key: 'on', label: 'Delivered', render: o => (o.deliveredAt ? dateTimeLabel(o.deliveredAt) : '–') },
    { key: 'value', label: 'Order value', align: 'right', render: o => inr(o.orderValue) },
    { key: 'pct', label: 'Commission', align: 'right', render: o => (o.freeBooking ? <StatusChip label={`Free booking #${o.bookingNo}`} tone="green" /> : <b>{inr(o.commission)} <Typography component="span" variant="caption" color="text.secondary">({o.commissionPct}%)</Typography></b>) },
    { key: 'wallet', label: 'To the wallet', align: 'right', render: o => <Stack sx={{ alignItems: 'flex-end' }}><span>{o.walletCredit < 0 ? `−${inr(-o.walletCredit)}` : inr(o.walletCredit)}</span>{o.balanceMethod === 'cash' && <Typography variant="caption" color="text.secondary">cash balance kept</Typography>}</Stack> },
  ];
  // The totals for the dates picked (not the last range's while the new one loads).
  const t = total.currentData;
  const totalsLoading = !t && total.isFetching;
  return (
    <>
      <HelpNote>Every delivered tailoring order with the commission we kept (stored when the boutique accepted it, so later changes in Settings don’t change it). Free bookings keep no commission.</HelpNote>
      <Grid container spacing={2} sx={{ mb: 2 }}>
        {[
          ['Commission', t ? inr(t.commission) : '–', `${t?.deliveredOrders ?? 0} delivered order${t?.deliveredOrders === 1 ? '' : 's'}`],
          ['Boutiques earned', t ? inr(t.partnerEarnings) : '–', 'Order value − commission'],
          ['Free bookings', t ? String(t.freeBookingOrders) : '–', 'Delivered with no commission'],
        ].map(([label, value, hint]) => (
          <Grid key={label} size={{ xs: 12, sm: 4 }}><StatCard label={label} value={value} hint={hint} loading={totalsLoading} /></Grid>
        ))}
      </Grid>
      <ListToolbar
        {...list}
        total={res.data?.meta.total ?? 0}
        noun="orders"
        searchPlaceholder="Search order no., boutique, customer…"
        dates
        filters={[{ name: 'free', label: 'Booking', options: [{ value: 'no', label: 'Commission taken' }, { value: 'yes', label: 'Free booking' }] }]}
      />
      <DataTable
        columns={columns}
        rows={res.data?.items ?? []}
        rowKey={o => o.orderId}
        total={res.data?.meta.total ?? 0}
        page={params.page}
        limit={params.limit}
        onPage={page => list.set({ page })}
        onLimit={l => list.set({ limit: l })}
        empty={list.active ? 'No orders match.' : 'No delivered orders yet.'}
        loading={res.isFetching && !res.currentData}
      />
    </>
  );
}

export default function MoneyPage() {
  const [sp, setSp] = useSearchParams();
  const tab: TabId = (TABS as readonly string[]).includes(sp.get('tab') ?? '') ? (sp.get('tab') as TabId) : 'overview';
  return (
    <>
      <PageHeader title="Money & withdrawals" subtitle="Payments from customers and refunds, boutique wallets, withdrawal requests and our commission." />
      <Tabs value={tab} onChange={(_, v: TabId) => setSp(v === 'overview' ? {} : { tab: v }, { replace: true })} variant="scrollable" sx={{ mb: 2.5, borderBottom: 1, borderColor: 'divider' }}>
        {TABS.map(t => <Tab key={t} value={t} label={TAB_LABEL[t]} />)}
      </Tabs>
      {tab === 'overview' && <Overview />}
      {tab === 'payments' && <Payments />}
      {tab === 'withdrawals' && <Withdrawals />}
      {tab === 'wallets' && <Wallets />}
      {tab === 'commission' && <Commission />}
    </>
  );
}
