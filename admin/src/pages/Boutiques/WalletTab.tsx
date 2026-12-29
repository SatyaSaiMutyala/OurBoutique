import { Button, Grid, Stack, Table, TableBody, TableCell, TableHead, TablePagination, TableRow, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAdjustWalletMutation, useBoutiqueWalletQuery, useWalletEntriesQuery, type ApiBoutique } from '../../api';
import { FormDialog, HelpNote, SectionCard, StatCard } from '../../components/common';
import { useCanRefund } from '../../components/money/paymentLabels';
import { WithdrawalsTable } from '../../components/money/WithdrawalsTable';
import { WALLET_ENTRY_LABELS, WITHDRAWAL_STATUS_LABELS, type WalletEntryView } from '../../contract';
import { colors } from '../../theme';
import { dateLabel, dateTimeLabel, inr } from '../../utils/format';
import { LoadingRows } from '../../components/layout/PageLoader';

const signed = (n: number) => (n < 0 ? `−${inr(-n)}` : `+${inr(n)}`);
const balance = (n: number) => (n < 0 ? `−${inr(-n)}` : inr(n));

function detailOf(e: WalletEntryView) {
  if (e.order) return <><Link to={`/orders/${e.order.id}`}>{e.order.id}</Link> · {e.order.customer} · {e.order.title}{e.order.cashKept ? ` · ${inr(e.order.cashKept)} cash kept` : ''}</>;
  if (e.withdrawal) return `${e.withdrawal.id} · ${WITHDRAWAL_STATUS_LABELS[e.withdrawal.status]}${e.note ? ` · ${e.note}` : ''}`;
  return e.note ?? '–';
}

/** A boutique's wallet: balance, this week's withdrawals, its withdrawal requests and every move of money. */
export function WalletTab({ boutique: b }: { boutique: ApiBoutique }) {
  const canAdjust = useCanRefund();
  const wallet = useBoutiqueWalletQuery(b.id, { refetchOnMountOrArgChange: true });
  // Its own paging (the withdrawals list above uses the page URL).
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(15);
  const entries = useWalletEntriesQuery({ boutiqueId: b.id, page, limit }, { refetchOnMountOrArgChange: true });
  const [adjust, adjusting] = useAdjustWalletMutation();
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const w = wallet.data;
  const walletLoading = !w && wallet.isFetching;
  const amountValue = Number(amount);
  const amountOk = /^-?\d+$/.test(amount.trim()) && amountValue !== 0;

  return (
    <Stack spacing={2.5}>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard label="Wallet balance" value={w ? balance(w.balance) : '–'} loading={walletLoading} hint={w && w.balance < 0 ? 'They owe us this (cash they kept)' : 'What we owe this boutique now'} accent={w && w.balance < 0 ? colors.danger : undefined} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard label="Being paid" value={w ? inr(w.processing) : '–'} loading={walletLoading} hint="Withdrawals asked for, not paid yet" accent={colors.magenta} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard label="Withdrawals this week" value={w ? `${w.withdrawalsThisWeek} of ${w.withdrawalsPerWeek}` : '–'} loading={walletLoading} hint={w ? `Starts again ${dateLabel(w.resetsOn)} · limit in Settings` : 'Limit is set in Settings'} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard label="Earned this month" value={w ? inr(w.month.earnings) : '–'} loading={walletLoading} hint={w ? `${w.month.orders} delivered · ${inr(w.month.commission)} commission` : 'Delivered orders'} accent={colors.success} />
        </Grid>
      </Grid>

      <SectionCard
        title="Withdrawal requests"
        action={canAdjust ? <Button size="small" variant="outlined" onClick={() => { setAmount(''); setNote(''); setOpen(true); }}>Adjust wallet</Button> : undefined}
      >
        {!b.bank && <HelpNote>No bank account yet: they add it in the partner app (or edit the boutique to add it). They can’t withdraw until then.</HelpNote>}
        <WithdrawalsTable boutiqueId={b.id} />
      </SectionCard>

      <SectionCard title="Wallet history" subtitle="Every move of money, newest first, with the balance after it" padded={false}>
        {entries.data?.items.length ? (
          <>
            <Table size="small">
              <TableHead>
                <TableRow><TableCell>When</TableCell><TableCell>What</TableCell><TableCell>Details</TableCell><TableCell align="right">Amount</TableCell><TableCell align="right">Balance</TableCell></TableRow>
              </TableHead>
              <TableBody>
                {entries.data.items.map(e => (
                  <TableRow key={e.id}>
                    <TableCell>{dateTimeLabel(e.createdAt)}</TableCell>
                    <TableCell>{WALLET_ENTRY_LABELS[e.kind]}</TableCell>
                    <TableCell>{detailOf(e)}</TableCell>
                    <TableCell align="right" sx={{ color: e.amount < 0 ? colors.danger : colors.success, fontWeight: 700 }}>{signed(e.amount)}</TableCell>
                    <TableCell align="right">{balance(e.balanceAfter)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <TablePagination
              component="div"
              count={entries.data.meta.total}
              page={page - 1}
              rowsPerPage={limit}
              rowsPerPageOptions={[15, 30, 50]}
              onPageChange={(_, p) => setPage(p + 1)}
              onRowsPerPageChange={e => { setLimit(Number(e.target.value)); setPage(1); }}
            />
          </>
        ) : (
          entries.isFetching && !entries.currentData ? (
            <LoadingRows label="Loading the wallet" rows={5} />
          ) : (
            <Typography sx={{ p: 2.5 }} color="text.secondary">Nothing yet. Earnings come in when their orders are delivered.</Typography>
          )
        )}
      </SectionCard>

      {open && (
        <FormDialog
          open
          title={`Adjust ${b.name}’s wallet`}
          submitLabel="Save"
          submitDisabled={!amountOk || note.trim().length < 3 || adjusting.isLoading}
          onClose={() => setOpen(false)}
          onSubmit={async () => {
            const res = await adjust({ boutiqueId: b.id, amount: amountValue, note: note.trim() });
            if (!('error' in res)) setOpen(false);
          }}
        >
          <TextField
            label="Amount (₹)"
            value={amount}
            onChange={e => setAmount(e.target.value.replace(/[^\d-]/g, '').replace(/(?!^)-/g, ''))}
            helperText="Positive adds to the wallet; with a minus (−500) it takes money off"
            autoFocus
          />
          <TextField label="Why (the boutique sees this in its history)" value={note} onChange={e => setNote(e.target.value)} />
        </FormDialog>
      )}
    </Stack>
  );
}
