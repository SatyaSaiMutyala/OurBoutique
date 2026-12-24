import { Box, Button, Grid, Stack, Tab, Tabs, TextField, Typography } from '@mui/material';
import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ConfirmDialog, DataTable, HelpNote, ListToolbar, PageHeader, SectionCard, StatCard, StatusChip, WithdrawalChip, type Column } from '../../components/common';
import { useList } from '../../hooks/useList';
import { approveWithdrawal, declineWithdrawal } from '../../store/actions';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { colors } from '../../theme';
import type { Boutique, Payment, PaymentKind, Withdrawal } from '../../types/models';
import { dateTimeLabel, inr } from '../../utils/format';
import { moneySummary } from '../../utils/money';

const TABS = ['overview', 'payments', 'withdrawals', 'wallets'] as const;
type TabId = (typeof TABS)[number];
const TAB_LABEL: Record<TabId, string> = { overview: 'Overview', payments: 'Payments', withdrawals: 'Withdrawals', wallets: 'Boutique wallets' };

const KIND: Record<PaymentKind, [string, 'blue' | 'violet' | 'plum' | 'red']> = {
  advance: ['Advance', 'blue'],
  balance: ['Balance at delivery', 'violet'],
  dress: ['Dress order', 'plum'],
  refund: ['Refund', 'red'],
};

function Overview() {
  const state = useAppSelector(s => s);
  const m = useMemo(() => moneySummary(state), [state]);
  const s = state.settings;
  return (
    <Stack spacing={2.5}>
      <Grid container spacing={2}>
        {[
          ['Collected online', inr(m.online), 'Paid in the app by customers', colors.info],
          ['Refunded', inr(m.refunds), 'Sent back to customers', colors.danger],
          ['Cash collected', inr(m.cash), 'Kept by boutiques at delivery', colors.orange],
          ['Our commission', inr(m.commission), `Tailoring ${inr(m.tailoringCommission)} · Dresses ${inr(m.dressCommission)}`, colors.success],
          ['In boutique wallets', inr(m.wallets), 'We owe this to boutiques', colors.plum],
          ['Withdrawals to pay', inr(m.withdrawalsToPay), `${m.withdrawalsToPayCount} waiting · ${inr(m.paidOut)} paid so far`, colors.magenta],
        ].map(([label, value, hint, accent]) => (
          <Grid key={label} size={{ xs: 12, sm: 6, md: 4 }}>
            <StatCard label={label} value={value} hint={hint} accent={accent} />
          </Grid>
        ))}
      </Grid>
      <SectionCard title="How money moves">
        <Stack spacing={1.25}>
          {[
            `Tailoring: the customer pays ${s.advancePct}% in the app after the measurements, and the rest at delivery — online${s.cashOnDelivery ? ' or in cash to the boutique / delivery partner' : ''}.`,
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

function Payments() {
  const payments = useAppSelector(s => s.money.payments);
  const list = useList(
    payments,
    {
      search: p => [p.id, p.orderId, p.customerName, p.method],
      date: p => p.on,
      filters: { kind: (p, v) => p.kind === v, method: (p, v) => (v === 'cash' ? p.cash : !p.cash) },
    },
    ['kind', 'method'],
  );
  const total = list.rows.reduce((t, p) => t + p.amount, 0);
  const columns: Column<Payment>[] = [
    { key: 'order', label: 'Order', render: p => <Link to={p.orderId.startsWith('SO') ? `/dress-orders/${p.orderId}` : `/orders/${p.orderId}`}>{p.orderId}</Link> },
    { key: 'customer', label: 'Customer', render: p => p.customerName },
    { key: 'kind', label: 'For', render: p => <StatusChip label={KIND[p.kind][0]} tone={KIND[p.kind][1]} /> },
    { key: 'method', label: 'Method', render: p => p.method },
    { key: 'amount', label: 'Amount', align: 'right', render: p => <b style={{ color: p.amount < 0 ? colors.danger : undefined }}>{inr(p.amount)}</b> },
    { key: 'on', label: 'When', render: p => dateTimeLabel(p.on) },
  ];
  return (
    <>
      <ListToolbar
        {...list}
        noun="payments"
        searchPlaceholder="Search order no., customer, method…"
        dates
        filters={[
          { name: 'kind', label: 'For', options: (Object.keys(KIND) as PaymentKind[]).map(k => ({ value: k, label: KIND[k][0] })) },
          { name: 'method', label: 'Method', options: [{ value: 'online', label: 'Online' }, { value: 'cash', label: 'Cash' }] },
        ]}
      />
      <DataTable columns={columns} rows={list.rows} rowKey={p => p.id} total={list.total} page={list.params.page} limit={list.params.limit} onPage={page => list.set({ page })} onLimit={limit => list.set({ limit })} empty="No payments match." />
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>Total on this page: {inr(total)}</Typography>
    </>
  );
}

function Withdrawals() {
  const dispatch = useAppDispatch();
  const withdrawals = useAppSelector(s => s.money.withdrawals);
  const boutiques = useAppSelector(s => s.boutiques);
  const [paying, setPaying] = useState<Withdrawal | null>(null);
  const [rejecting, setRejecting] = useState<Withdrawal | null>(null);
  const [text, setText] = useState('');
  const b = (id: string) => boutiques.find(x => x.id === id);
  const sorted = useMemo(() => [...withdrawals].sort((x, y) => (x.status === 'requested' ? -1 : 0) - (y.status === 'requested' ? -1 : 0) || y.requestedOn.localeCompare(x.requestedOn)), [withdrawals]);
  const list = useList(
    sorted,
    { search: w => [w.id, b(w.boutiqueId)?.name, w.reference], date: w => w.requestedOn, filters: { status: (w, v) => w.status === v, boutique: (w, v) => w.boutiqueId === v } },
    ['status', 'boutique'],
  );
  const columns: Column<Withdrawal>[] = [
    { key: 'id', label: 'Request', render: w => <b>{w.id}</b> },
    { key: 'boutique', label: 'Boutique', render: w => <Link to={`/boutiques/${w.boutiqueId}?tab=money`}>{b(w.boutiqueId)?.name ?? w.boutiqueId}</Link> },
    { key: 'bank', label: 'To bank', render: w => { const x = b(w.boutiqueId); return x ? `${x.bank.name} ••${x.bank.account.slice(-4)} · ${x.bank.ifsc}` : '–'; } },
    { key: 'amount', label: 'Amount', align: 'right', render: w => <b>{inr(w.amount)}</b> },
    { key: 'on', label: 'Asked on', render: w => dateTimeLabel(w.requestedOn) },
    { key: 'status', label: 'Status', render: w => <WithdrawalChip status={w.status} /> },
    {
      key: 'actions',
      label: '',
      align: 'right',
      render: w =>
        w.status === 'requested' ? (
          <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end' }}>
            <Button size="small" variant="contained" onClick={() => { setText(''); setPaying(w); }}>Pay</Button>
            <Button size="small" color="error" onClick={() => { setText(''); setRejecting(w); }}>Reject</Button>
          </Stack>
        ) : (
          <Typography variant="caption" color="text.secondary">{w.reference}</Typography>
        ),
    },
  ];
  return (
    <>
      <HelpNote>The amount left the boutique’s wallet when they asked. Pay it to their bank, then enter the bank reference (UTR). Rejecting puts the amount back in their wallet.</HelpNote>
      <ListToolbar
        {...list}
        noun="withdrawals"
        searchPlaceholder="Search request, boutique, reference…"
        dates
        filters={[
          { name: 'status', label: 'Status', options: [{ value: 'requested', label: 'To pay' }, { value: 'paid', label: 'Paid' }, { value: 'rejected', label: 'Rejected' }] },
          { name: 'boutique', label: 'Boutique', options: boutiques.filter(x => x.status === 'approved').map(x => ({ value: x.id, label: x.name })) },
        ]}
      />
      <DataTable columns={columns} rows={list.rows} rowKey={w => w.id} total={list.total} page={list.params.page} limit={list.params.limit} onPage={page => list.set({ page })} onLimit={limit => list.set({ limit })} empty="No withdrawals match." />
      <ConfirmDialog
        open={!!paying}
        title={paying ? `Pay ${inr(paying.amount)} to ${b(paying.boutiqueId)?.name}?` : ''}
        message="Send the money to their bank first, then enter the bank reference."
        confirmLabel="Mark paid"
        confirmDisabled={text.trim().length < 6}
        onClose={() => setPaying(null)}
        onConfirm={() => paying && dispatch(approveWithdrawal(paying.id, text.trim()))}
      >
        <TextField label="Bank reference (UTR)" value={text} onChange={e => setText(e.target.value)} autoFocus />
      </ConfirmDialog>
      <ConfirmDialog
        open={!!rejecting}
        title={rejecting ? `Reject ${rejecting.id}?` : ''}
        message={rejecting ? `${inr(rejecting.amount)} goes back to the boutique’s wallet.` : ''}
        confirmLabel="Reject"
        danger
        confirmDisabled={text.trim().length < 5}
        onClose={() => setRejecting(null)}
        onConfirm={() => rejecting && dispatch(declineWithdrawal(rejecting.id, text.trim()))}
      >
        <TextField label="Reason (shown to the boutique)" value={text} onChange={e => setText(e.target.value)} autoFocus />
      </ConfirmDialog>
    </>
  );
}

function Wallets() {
  const navigate = useNavigate();
  const boutiques = useAppSelector(s => s.boutiques);
  const limit = useAppSelector(s => s.settings.withdrawalsPerWeek);
  const approved = useMemo(() => [...boutiques].filter(b => b.status !== 'pending').sort((a, b) => b.wallet - a.wallet), [boutiques]);
  const list = useList(approved, { search: b => [b.name, b.owner, b.area] });
  const columns: Column<Boutique>[] = [
    { key: 'name', label: 'Boutique', render: b => <b>{b.name}</b> },
    { key: 'wallet', label: 'Wallet balance', align: 'right', render: b => <b>{inr(b.wallet)}</b> },
    { key: 'week', label: 'Withdrawals this week', align: 'right', render: b => `${b.withdrawalsThisWeek} of ${limit}` },
    { key: 'bank', label: 'Bank', render: b => (b.bank.account ? `${b.bank.name} ••${b.bank.account.slice(-4)}` : 'Not added') },
  ];
  return (
    <>
      <ListToolbar {...list} noun="boutiques" searchPlaceholder="Search boutique…" />
      <DataTable columns={columns} rows={list.rows} rowKey={b => b.id} total={list.total} page={list.params.page} limit={list.params.limit} onPage={page => list.set({ page })} onLimit={l => list.set({ limit: l })} onRowClick={b => navigate(`/boutiques/${b.id}?tab=money`)} />
    </>
  );
}

export default function MoneyPage() {
  const [sp, setSp] = useSearchParams();
  const tab: TabId = (TABS as readonly string[]).includes(sp.get('tab') ?? '') ? (sp.get('tab') as TabId) : 'overview';
  return (
    <>
      <PageHeader title="Money & withdrawals" subtitle="Payments from customers, our commission, boutique wallets and withdrawal requests." />
      <Tabs value={tab} onChange={(_, v: TabId) => setSp(v === 'overview' ? {} : { tab: v }, { replace: true })} variant="scrollable" sx={{ mb: 2.5, borderBottom: 1, borderColor: 'divider' }}>
        {TABS.map(t => <Tab key={t} value={t} label={TAB_LABEL[t]} />)}
      </Tabs>
      {tab === 'overview' && <Overview />}
      {tab === 'payments' && <Payments />}
      {tab === 'withdrawals' && <Withdrawals />}
      {tab === 'wallets' && <Wallets />}
    </>
  );
}
