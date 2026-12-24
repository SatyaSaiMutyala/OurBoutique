import { Box, Button, FormControlLabel, Grid, InputAdornment, Rating, Stack, Switch, Tab, Table, TableBody, TableCell, TableHead, TableRow, Tabs, TextField, Typography } from '@mui/material';
import { useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  BoutiqueStatusChip,
  ConfirmDialog,
  DressOrderStatusChip,
  DressStatusChip,
  FormDialog,
  HelpNote,
  InfoRow,
  KycChip,
  OrderStatusChip,
  PageHeader,
  SectionCard,
  StatCard,
  Thumb,
  WithdrawalChip,
} from '../../components/common';
import { dressPrice } from '../../contract';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setBoutiqueStatus, setKycStatus, updateBoutique } from '../../store/slices/boutiques';
import { toggleReview } from '../../store/slices/reviews';
import { notify } from '../../store/slices/ui';
import { colors } from '../../theme';
import type { Boutique, BoutiqueStatus } from '../../types/models';
import { dateLabel, dateTimeLabel, inr, phoneLabel } from '../../utils/format';
import { boutiquesOf, dressItemsLabel, dressOrderTotal, itemsLabel, quoteOf, walletCreditOf } from '../../utils/orders';
import NotFoundPage from '../NotFound/NotFoundPage';
import { BoutiqueFormDialog } from './BoutiqueFormDialog';
import { PricesTab } from './PricesTab';

const TABS = ['overview', 'prices', 'dresses', 'orders', 'money', 'kyc', 'reviews'] as const;
type TabId = (typeof TABS)[number];
const TAB_LABEL: Record<TabId, string> = { overview: 'Overview', prices: 'Services & prices', dresses: 'Dresses', orders: 'Orders', money: 'Wallet', kyc: 'KYC documents', reviews: 'Reviews' };

type StatusAction = { label: string; done: string; status: BoutiqueStatus; danger?: boolean; message: string; needsReason?: boolean };

const actionsFor = (b: Boutique): StatusAction[] => {
  switch (b.status) {
    case 'pending':
      return [
        { label: 'Approve', done: 'approved · now live for customers', status: 'approved', message: `${b.name} goes live: customers nearby can book them and they can add dresses.` },
        { label: 'Reject', done: 'rejected · they’ve been told why', status: 'rejected', danger: true, needsReason: true, message: 'They are told why and can fix it and apply again.' },
      ];
    case 'approved':
      return [{ label: 'Block', done: 'blocked · hidden from customers', status: 'blocked', danger: true, message: 'They go offline at once: customers can’t book them or buy their dresses. Running orders stay as they are.' }];
    case 'blocked':
      return [{ label: 'Unblock', done: 'unblocked · can take orders again', status: 'approved', message: 'They can log in and take orders again.' }];
    case 'rejected':
      return [{ label: 'Approve', done: 'approved · now live for customers', status: 'approved', message: `${b.name} goes live.` }];
  }
};

export default function BoutiqueDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [sp, setSp] = useSearchParams();
  const boutiques = useAppSelector(s => s.boutiques);
  const settings = useAppSelector(s => s.settings);
  const allOrders = useAppSelector(s => s.orders);
  const dresses = useAppSelector(s => s.dresses);
  const withdrawals = useAppSelector(s => s.money.withdrawals);
  const allReviews = useAppSelector(s => s.reviews);
  const b = boutiques.find(x => x.id === id);
  const tab: TabId = (TABS as readonly string[]).includes(sp.get('tab') ?? '') ? (sp.get('tab') as TabId) : 'overview';
  const [editing, setEditing] = useState(false);
  const [action, setAction] = useState<StatusAction | null>(null);
  const [reason, setReason] = useState('');
  const [pctOpen, setPctOpen] = useState(false);
  const [pct, setPct] = useState('');

  const orders = useMemo(() => allOrders.filter(o => o.boutiqueId === id).sort((a, c) => c.createdOn.localeCompare(a.createdOn)), [allOrders, id]);
  const dressOrders = useMemo(() => dresses.orders.filter(o => boutiquesOf(o).includes(id)), [dresses.orders, id]);
  const myDresses = useMemo(() => dresses.items.filter(d => d.boutiqueId === id), [dresses.items, id]);
  const myWithdrawals = useMemo(() => withdrawals.filter(w => w.boutiqueId === id), [withdrawals, id]);
  const reviews = useMemo(() => allReviews.filter(r => r.boutiqueId === id), [allReviews, id]);

  if (!b) return <NotFoundPage />;
  const pctValue = Number(pct);

  return (
    <>
      <PageHeader
        backTo="/boutiques"
        title={
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
            <Thumb src={b.image} name={b.name} size={44} />
            <span>{b.name}</span>
            <BoutiqueStatusChip status={b.status} />
          </Stack>
        }
        subtitle={`${b.owner} · ${b.area} · joined ${dateLabel(b.joinedOn)}`}
        actions={
          <>
            <Button variant="outlined" onClick={() => setEditing(true)}>Edit details</Button>
            {actionsFor(b).map(a => (
              <Button key={a.label} variant={a.danger ? 'outlined' : 'contained'} color={a.danger ? 'error' : 'primary'} onClick={() => { setReason(''); setAction(a); }}>
                {a.label}
              </Button>
            ))}
          </>
        }
      />
      <Tabs value={tab} onChange={(_, v: TabId) => setSp(v === 'overview' ? {} : { tab: v }, { replace: true })} variant="scrollable" sx={{ mb: 2.5, borderBottom: 1, borderColor: 'divider' }}>
        {TABS.map(t => <Tab key={t} value={t} label={TAB_LABEL[t]} />)}
      </Tabs>

      {tab === 'overview' && (
        <Grid container spacing={2.5}>
          {b.status === 'rejected' && b.rejectReason && (
            <Grid size={12}><HelpNote>Rejected: {b.rejectReason}</HelpNote></Grid>
          )}
          <Grid size={{ xs: 12, md: 6 }}>
            <SectionCard title="Details">
              <InfoRow label="Owner" value={b.owner} />
              <InfoRow label="Mobile" value={phoneLabel(b.phone)} />
              <InfoRow label="Email" value={b.email ?? '–'} />
              <InfoRow label="Address" value={b.address} />
              <InfoRow label="Running since" value={b.since} />
              <InfoRow label="Rating" value={b.reviews ? `${b.rating}★ · ${b.reviews.toLocaleString('en-IN')} reviews` : 'No reviews yet'} />
              <InfoRow label="Orders done" value={b.ordersDone.toLocaleString('en-IN')} />
              <InfoRow label="Shop gallery" value={`${b.galleryCount} photos`} />
            </SectionCard>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Stack spacing={2.5}>
              <SectionCard title="Taking orders">
                <FormControlLabel
                  control={
                    <Switch
                      checked={b.online}
                      disabled={b.status !== 'approved'}
                      onChange={(_, on) => {
                        dispatch(updateBoutique({ id: b.id, patch: { online: on } }));
                        dispatch(notify({ message: on ? `${b.name} is online · customers can book them` : `${b.name} is offline · hidden from customers`, severity: on ? 'success' : 'info' }));
                      }}
                    />
                  }
                  label={b.online ? 'Online — customers can book' : 'Offline — hidden from new bookings'}
                />
                {b.status !== 'approved' && <Typography variant="caption" color="text.secondary" component="div">Approve the boutique first.</Typography>}
              </SectionCard>
              <SectionCard title="Commission on ready-made dresses" action={<Button size="small" onClick={() => { setPct(String(b.dressCommissionPct)); setPctOpen(true); }}>Change</Button>}>
                <Typography sx={{ fontSize: 28, fontWeight: 800 }}>{b.dressCommissionPct}%</Typography>
                <Typography variant="body2" color="text.secondary">
                  Added on top of their price. Example: they set ₹600 → customers pay {inr(dressPrice(600, b.dressCommissionPct))}, they get ₹600.
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  Tailoring commission is {settings.commissionPct}% for every boutique (Settings).
                </Typography>
              </SectionCard>
              <SectionCard title="Bank account (for withdrawals)">
                <InfoRow label="Bank" value={b.bank.name || '–'} />
                <InfoRow label="Account" value={b.bank.account ? `•••• ${b.bank.account.slice(-4)}` : '–'} />
                <InfoRow label="IFSC" value={b.bank.ifsc || '–'} />
              </SectionCard>
            </Stack>
          </Grid>
        </Grid>
      )}

      {tab === 'prices' && <PricesTab key={b.id} boutique={b} />}

      {tab === 'dresses' && (
        <SectionCard title={`Ready-made dresses (${myDresses.length})`} subtitle="Their price · what customers pay · stock" padded={false}>
          {myDresses.length ? (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Dress</TableCell>
                  <TableCell align="right">Their price</TableCell>
                  <TableCell align="right">Customers pay</TableCell>
                  <TableCell align="right">Stock</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {myDresses.map(d => (
                  <TableRow key={d.id} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(`/dresses?search=${encodeURIComponent(d.name)}`)}>
                    <TableCell>
                      <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
                        <Thumb src={d.photo} name={d.name} size={36} />
                        <b>{d.name}</b>
                      </Stack>
                    </TableCell>
                    <TableCell align="right">{inr(d.vendorPrice)}</TableCell>
                    <TableCell align="right">{inr(dressPrice(d.vendorPrice, b.dressCommissionPct))}</TableCell>
                    <TableCell align="right">{d.stock}</TableCell>
                    <TableCell><DressStatusChip status={d.status} stock={d.stock} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <Typography sx={{ p: 2.5 }} color="text.secondary">No dresses added yet.</Typography>
          )}
        </SectionCard>
      )}

      {tab === 'orders' && (
        <Stack spacing={2.5}>
          <SectionCard title={`Tailoring orders (${orders.length})`} padded={false}>
            {orders.length ? (
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Order</TableCell>
                    <TableCell>Customer</TableCell>
                    <TableCell align="right">Order value</TableCell>
                    <TableCell align="right">Boutique earns</TableCell>
                    <TableCell>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {orders.map(o => {
                    const q = quoteOf(o);
                    return (
                      <TableRow key={o.id} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(`/orders/${o.id}`)}>
                        <TableCell><b>{o.id}</b><Typography variant="caption" color="text.secondary" component="div">{itemsLabel(o)}</Typography></TableCell>
                        <TableCell>{o.customerName}</TableCell>
                        <TableCell align="right">{inr(q.orderValue)}</TableCell>
                        <TableCell align="right">{inr(q.partnerEarning)}</TableCell>
                        <TableCell><OrderStatusChip status={o.status} /></TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            ) : (
              <Typography sx={{ p: 2.5 }} color="text.secondary">No tailoring orders yet.</Typography>
            )}
          </SectionCard>
          <SectionCard title={`Dress orders (${dressOrders.length})`} padded={false}>
            {dressOrders.length ? (
              <Table size="small">
                <TableBody>
                  {dressOrders.map(o => (
                    <TableRow key={o.id} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(`/dress-orders/${o.id}`)}>
                      <TableCell><b>{o.id}</b><Typography variant="caption" color="text.secondary" component="div">{dressItemsLabel(o)}</Typography></TableCell>
                      <TableCell>{o.customerName}</TableCell>
                      <TableCell align="right">{inr(dressOrderTotal(o))}</TableCell>
                      <TableCell><DressOrderStatusChip status={o.status} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <Typography sx={{ p: 2.5 }} color="text.secondary">No dress orders yet.</Typography>
            )}
          </SectionCard>
        </Stack>
      )}

      {tab === 'money' && (
        <Stack spacing={2.5}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 4 }}><StatCard label="Wallet balance" value={inr(b.wallet)} hint="What we owe this boutique now" /></Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <StatCard label="Withdrawals this week" value={`${b.withdrawalsThisWeek} of ${settings.withdrawalsPerWeek}`} hint={b.withdrawalsThisWeek >= settings.withdrawalsPerWeek ? 'Limit reached — next week resets it' : 'Limit is set in Settings'} accent={colors.magenta} />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <StatCard label="Earned from delivered orders" value={inr(orders.reduce((t, o) => t + walletCreditOf(o), 0))} hint="Added to the wallet (cash balances already with them)" accent={colors.success} />
            </Grid>
          </Grid>
          <SectionCard title="Withdrawals" padded={false}>
            {myWithdrawals.length ? (
              <Table size="small">
                <TableHead>
                  <TableRow><TableCell>Request</TableCell><TableCell>Asked on</TableCell><TableCell align="right">Amount</TableCell><TableCell>Status</TableCell><TableCell>Bank reference / reason</TableCell></TableRow>
                </TableHead>
                <TableBody>
                  {myWithdrawals.map(w => (
                    <TableRow key={w.id}>
                      <TableCell><b>{w.id}</b></TableCell>
                      <TableCell>{dateTimeLabel(w.requestedOn)}</TableCell>
                      <TableCell align="right">{inr(w.amount)}</TableCell>
                      <TableCell><WithdrawalChip status={w.status} /></TableCell>
                      <TableCell>{w.reference ?? '–'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <Typography sx={{ p: 2.5 }} color="text.secondary">No withdrawals yet.</Typography>
            )}
          </SectionCard>
        </Stack>
      )}

      {tab === 'kyc' && (
        <SectionCard title="KYC documents" subtitle="Check each document; approve the boutique once the required ones are verified." padded={false}>
          <Table size="small">
            <TableBody>
              {b.kyc.map(d => (
                <TableRow key={d.id}>
                  <TableCell><b>{d.title}</b></TableCell>
                  <TableCell><KycChip status={d.status} /></TableCell>
                  <TableCell align="right">
                    {d.status !== 'missing' && (
                      <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end' }}>
                        {d.status !== 'verified' && (
                          <Button size="small" variant="contained" onClick={() => { dispatch(setKycStatus({ id: b.id, docId: d.id, status: 'verified' })); dispatch(notify({ message: `${b.name}: ${d.title} verified` })); }}>
                            Verify
                          </Button>
                        )}
                        {d.status !== 'rejected' && (
                          <Button size="small" color="error" onClick={() => { dispatch(setKycStatus({ id: b.id, docId: d.id, status: 'rejected' })); dispatch(notify({ message: `${b.name}: ${d.title} rejected · they’ll be asked to upload again`, severity: 'info' })); }}>
                            Reject
                          </Button>
                        )}
                      </Stack>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </SectionCard>
      )}

      {tab === 'reviews' && (
        <SectionCard title={`Reviews (${reviews.length})`} subtitle="Hide a review that breaks the rules (abuse, phone numbers, fake)." padded={false}>
          {reviews.length ? (
            reviews.map(r => (
              <Box key={r.id} sx={{ p: 2, borderBottom: 1, borderColor: 'divider', opacity: r.hidden ? 0.55 : 1 }}>
                <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                    <b>{r.customerName}</b>
                    <Rating value={r.rating} precision={0.5} readOnly size="small" />
                    <Typography variant="caption" color="text.secondary">{r.orderId} · {dateLabel(r.on)}</Typography>
                  </Stack>
                  <Button size="small" onClick={() => { dispatch(toggleReview(r.id)); dispatch(notify({ message: `Review by ${r.customerName} ${r.hidden ? 'shown again' : 'hidden from customers'}`, severity: r.hidden ? 'success' : 'info' })); }}>
                    {r.hidden ? 'Show' : 'Hide'}
                  </Button>
                </Stack>
                <Typography variant="body2" sx={{ mt: 0.5 }}>{r.text}</Typography>
              </Box>
            ))
          ) : (
            <Typography sx={{ p: 2.5 }} color="text.secondary">No reviews yet.</Typography>
          )}
        </SectionCard>
      )}

      {editing && (
        <BoutiqueFormDialog
          open
          isNew={false}
          initial={{ name: b.name, owner: b.owner, phone: b.phone, email: b.email, area: b.area, address: b.address, since: b.since, dressCommissionPct: b.dressCommissionPct, bank: b.bank }}
          takenPhones={boutiques.filter(x => x.id !== b.id).map(x => x.phone)}
          onClose={() => setEditing(false)}
          onSave={patch => {
            dispatch(updateBoutique({ id: b.id, patch }));
            dispatch(notify({ message: `${patch.name}: details saved` }));
            setEditing(false);
          }}
        />
      )}
      <ConfirmDialog
        open={!!action}
        title={action ? `${action.label} ${b.name}?` : ''}
        message={action?.message}
        confirmLabel={action?.label ?? ''}
        danger={action?.danger}
        confirmDisabled={!!action?.needsReason && reason.trim().length < 5}
        onClose={() => setAction(null)}
        onConfirm={() => {
          if (!action) return;
          dispatch(setBoutiqueStatus({ id: b.id, status: action.status, reason: reason.trim() }));
          dispatch(notify({ message: `${b.name} ${action.done}`, severity: action.danger ? 'info' : 'success' }));
        }}
      >
        {action?.needsReason && (
          <TextField label="Reason (shown to the boutique)" value={reason} onChange={e => setReason(e.target.value)} multiline minRows={2} autoFocus />
        )}
      </ConfirmDialog>
      <FormDialog
        open={pctOpen}
        title="Commission on dresses"
        submitLabel="Save"
        maxWidth="xs"
        submitDisabled={!pct || pctValue > 50}
        onClose={() => setPctOpen(false)}
        onSubmit={() => {
          dispatch(updateBoutique({ id: b.id, patch: { dressCommissionPct: pctValue } }));
          dispatch(notify({ message: `${b.name}: dress commission set to ${pctValue}%` }));
          setPctOpen(false);
        }}
      >
        <TextField
          label="Commission"
          value={pct}
          onChange={e => setPct(e.target.value.replace(/\D/g, '').slice(0, 2))}
          autoFocus
          helperText={pct ? `₹600 dress → customers pay ${inr(dressPrice(600, pctValue))}` : 'Between 0 and 50'}
          slotProps={{ input: { endAdornment: <InputAdornment position="end">%</InputAdornment> } }}
        />
      </FormDialog>
    </>
  );
}
