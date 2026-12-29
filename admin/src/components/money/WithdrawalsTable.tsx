import { Button, Stack, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useListWithdrawalsQuery, usePayWithdrawalMutation, useRejectWithdrawalMutation } from '../../api';
import type { WithdrawalView } from '../../contract';
import { useListParams } from '../../hooks/useListParams';
import { dateTimeLabel, inr } from '../../utils/format';
import { ConfirmDialog, DataTable, ListToolbar, WithdrawalChip, type Column } from '../common';
import { useCanRefund } from './paymentLabels';

const WITHDRAWAL_STATUS = [
  { value: 'requested', label: 'To pay' },
  { value: 'paid', label: 'Paid' },
  { value: 'rejected', label: 'Rejected' },
];

/** Withdrawal requests from the API, the ones to pay first. Paying records the bank reference; rejecting puts the money back. */
export function WithdrawalsTable({ boutiqueId }: { boutiqueId?: string }) {
  const list = useListParams(['status']);
  const { params } = list;
  const canPay = useCanRefund();
  const res = useListWithdrawalsQuery(
    { search: params.search, status: params.filters.status, boutiqueId, from: params.from, to: params.to, page: params.page, limit: params.limit },
    { refetchOnMountOrArgChange: true },
  );
  const [pay, paying] = usePayWithdrawalMutation();
  const [reject, rejecting] = useRejectWithdrawalMutation();
  const [toPay, setToPay] = useState<WithdrawalView | null>(null);
  const [toReject, setToReject] = useState<WithdrawalView | null>(null);
  const [text, setText] = useState('');
  const rows = res.data?.items ?? [];
  const columns: Column<WithdrawalView>[] = [
    { key: 'id', label: 'Request', render: w => <b>{w.id}</b> },
    ...(boutiqueId ? [] : [{ key: 'boutique', label: 'Boutique', render: (w: WithdrawalView) => <Link to={`/boutiques/${w.boutique.id}?tab=money`}>{w.boutique.name}</Link> }]),
    { key: 'bank', label: 'To bank', render: w => <Stack><span>{w.bank.name} ••{w.bank.account.slice(-4)} · {w.bank.ifsc}</span><Typography variant="caption" color="text.secondary">{w.bank.holder} · {w.bank.account}</Typography></Stack> },
    { key: 'amount', label: 'Amount', align: 'right', render: w => <b>{inr(w.amount)}</b> },
    { key: 'on', label: 'Asked on', render: w => dateTimeLabel(w.requestedAt) },
    { key: 'status', label: 'Status', render: w => <WithdrawalChip status={w.status} /> },
    {
      key: 'actions',
      label: '',
      align: 'right',
      render: w =>
        w.status === 'requested' && canPay ? (
          <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end' }}>
            <Button size="small" variant="contained" onClick={() => { setText(''); setToPay(w); }}>Pay</Button>
            <Button size="small" color="error" onClick={() => { setText(''); setToReject(w); }}>Reject</Button>
          </Stack>
        ) : (
          <Typography variant="caption" color="text.secondary">{w.status === 'paid' ? `Ref ${w.reference}` : w.status === 'rejected' ? w.rejectReason : 'Waiting'}</Typography>
        ),
    },
  ];
  return (
    <>
      <ListToolbar
        {...list}
        total={res.data?.meta.total ?? 0}
        noun="withdrawals"
        searchPlaceholder={boutiqueId ? 'Search request, reference…' : 'Search request, boutique, reference, account…'}
        dates
        filters={[{ name: 'status', label: 'Status', options: WITHDRAWAL_STATUS }]}
      />
      <DataTable
        columns={columns}
        rows={rows}
        rowKey={w => w.id}
        total={res.data?.meta.total ?? 0}
        page={params.page}
        limit={params.limit}
        onPage={page => list.set({ page })}
        onLimit={limit => list.set({ limit })}
        empty={list.active ? 'No withdrawals match. Try a different search.' : 'No withdrawals yet. Boutiques ask for their wallet from the partner app.'}
        loading={res.isFetching && !res.currentData}
      />
      <ConfirmDialog
        open={!!toPay}
        title={toPay ? `Pay ${inr(toPay.amount)} to ${toPay.boutique.name}?` : ''}
        message={toPay ? `Send it to ${toPay.bank.holder} · ${toPay.bank.name} · ${toPay.bank.account} · ${toPay.bank.ifsc} first, then enter the bank reference.` : ''}
        confirmLabel="Mark paid"
        confirmDisabled={text.trim().length < 6 || paying.isLoading}
        onClose={() => setToPay(null)}
        onConfirm={() => toPay && pay({ id: toPay.id, reference: text.trim() })}
      >
        <TextField label="Bank reference (UTR)" value={text} onChange={e => setText(e.target.value)} autoFocus />
      </ConfirmDialog>
      <ConfirmDialog
        open={!!toReject}
        title={toReject ? `Reject ${toReject.id}?` : ''}
        message={toReject ? `${inr(toReject.amount)} goes back to ${toReject.boutique.name}’s wallet.` : ''}
        confirmLabel="Reject"
        danger
        confirmDisabled={text.trim().length < 5 || rejecting.isLoading}
        onClose={() => setToReject(null)}
        onConfirm={() => toReject && reject({ id: toReject.id, reason: text.trim() })}
      >
        <TextField label="Reason (shown to the boutique)" value={text} onChange={e => setText(e.target.value)} autoFocus />
      </ConfirmDialog>
    </>
  );
}
