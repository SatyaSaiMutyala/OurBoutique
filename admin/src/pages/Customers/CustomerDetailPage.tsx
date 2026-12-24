import { Button, Grid, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from '@mui/material';
import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ActiveChip, ConfirmDialog, DressOrderStatusChip, FormDialog, InfoRow, OrderStatusChip, PageHeader, SectionCard, Thumb } from '../../components/common';
import { MEASUREMENT_FIELDS, formatInches, profileMeasurements } from '../../contract';
import { useAppDispatch, useAppSelector, useBoutiqueName } from '../../store/hooks';
import { adjustRewards, setCustomerStatus, updateCustomer } from '../../store/slices/customers';
import { notify } from '../../store/slices/ui';
import { dateLabel, dateTimeLabel, inr, phoneLabel } from '../../utils/format';
import { dressItemsLabel, dressOrderTotal, itemsLabel, quoteOf } from '../../utils/orders';
import NotFoundPage from '../NotFound/NotFoundPage';
import { CustomerFormDialog } from './CustomerFormDialog';

export default function CustomerDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const boutiqueName = useBoutiqueName();
  const customers = useAppSelector(s => s.customers);
  const allOrders = useAppSelector(s => s.orders);
  const allDressOrders = useAppSelector(s => s.dresses.orders);
  const c = customers.find(x => x.id === id);
  const orders = useMemo(() => allOrders.filter(o => o.customerId === id).sort((a, b) => b.createdOn.localeCompare(a.createdOn)), [allOrders, id]);
  const dressOrders = useMemo(() => allDressOrders.filter(o => o.customerId === id), [allDressOrders, id]);
  const measurements = useMemo(() => profileMeasurements(orders), [orders]);
  const [editing, setEditing] = useState(false);
  const [blocking, setBlocking] = useState(false);
  const [rewards, setRewards] = useState(false);
  const [amount, setAmount] = useState('');

  if (!c) return <NotFoundPage />;
  const blocked = c.status === 'blocked';
  const delta = Number(amount);

  return (
    <>
      <PageHeader
        backTo="/customers"
        title={
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <Thumb src={c.avatar} name={c.name} round size={44} />
            <span>{c.name}</span>
            <ActiveChip active={!blocked} off="Blocked" />
          </Stack>
        }
        subtitle={`Customer since ${dateLabel(c.joinedOn)}`}
        actions={
          <>
            <Button variant="outlined" onClick={() => setEditing(true)}>Edit details</Button>
            <Button variant="outlined" color={blocked ? 'success' : 'error'} onClick={() => setBlocking(true)}>
              {blocked ? 'Unblock' : 'Block'}
            </Button>
          </>
        }
      />
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 5 }}>
          <Stack spacing={2.5}>
            <SectionCard title="Details">
              <InfoRow label="Mobile" value={phoneLabel(c.phone)} />
              <InfoRow label="Email" value={c.email ?? '–'} />
              <InfoRow label="Area" value={`${c.area}, ${c.city}`} />
              <InfoRow label="Referral code" value={c.referralCode} />
            </SectionCard>
            <SectionCard title="Rewards" action={<Button size="small" onClick={() => setRewards(true)}>Add / remove</Button>}>
              <Typography sx={{ fontSize: 26, fontWeight: 800 }}>{inr(c.rewardsBalance)}</Typography>
              <Typography variant="body2" color="text.secondary">From scratch cards and referrals</Typography>
            </SectionCard>
            <SectionCard title="Saved addresses">
              {c.addresses.length ? (
                c.addresses.map(a => (
                  <InfoRow key={a.id} label={a.label} value={`${a.line}, ${a.area}, ${a.city} ${a.pincode}`} />
                ))
              ) : (
                <Typography color="text.secondary">No saved address yet.</Typography>
              )}
            </SectionCard>
          </Stack>
        </Grid>
        <Grid size={{ xs: 12, md: 7 }}>
          <Stack spacing={2.5}>
            <SectionCard title={`Tailoring orders (${orders.length})`} padded={false}>
              {orders.length ? (
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Order</TableCell>
                      <TableCell>Boutique</TableCell>
                      <TableCell align="right">Bill</TableCell>
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {orders.map(o => (
                      <TableRow key={o.id} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(`/orders/${o.id}`)}>
                        <TableCell>
                          <b>{o.id}</b>
                          <Typography variant="caption" color="text.secondary" component="div">{itemsLabel(o)} · {dateLabel(o.createdOn)}</Typography>
                        </TableCell>
                        <TableCell>{boutiqueName(o.boutiqueId)}</TableCell>
                        <TableCell align="right">{inr(quoteOf(o).customerTotal)}</TableCell>
                        <TableCell><OrderStatusChip status={o.status} /></TableCell>
                      </TableRow>
                    ))}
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
                        <TableCell>
                          <b>{o.id}</b>
                          <Typography variant="caption" color="text.secondary" component="div">{dressItemsLabel(o)} · {dateTimeLabel(o.placedOn)}</Typography>
                        </TableCell>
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
            <SectionCard title="Measurements" subtitle="Taken by tailors at home visits (latest per person)" padded={false}>
              {measurements.length ? (
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Person</TableCell>
                      {MEASUREMENT_FIELDS.slice(0, 4).map(f => <TableCell key={f} align="right">{f}</TableCell>)}
                      <TableCell>Taken by</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {measurements.map(m => (
                      <TableRow key={m.person}>
                        <TableCell><b>{m.person}</b></TableCell>
                        {m.values.slice(0, 4).map((v, i) => <TableCell key={i} align="right">{formatInches(v)}″</TableCell>)}
                        <TableCell>{m.takenBy} · {m.orderId}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <Typography sx={{ p: 2.5 }} color="text.secondary">No measurements yet — the tailor adds them at the first home visit.</Typography>
              )}
            </SectionCard>
          </Stack>
        </Grid>
      </Grid>

      {editing && (
        <CustomerFormDialog
          open
          initial={{ name: c.name, phone: c.phone, email: c.email, area: c.area, city: c.city }}
          takenPhones={customers.filter(x => x.id !== c.id).map(x => x.phone)}
          onClose={() => setEditing(false)}
          onSave={patch => {
            dispatch(updateCustomer({ id: c.id, patch }));
            dispatch(notify({ message: `${patch.name}’s details saved` }));
            setEditing(false);
          }}
        />
      )}
      <ConfirmDialog
        open={blocking}
        title={blocked ? `Unblock ${c.name}?` : `Block ${c.name}?`}
        message={blocked ? 'They can log in and book again.' : 'They will be logged out and can’t log in, book or buy until you unblock them. Their orders stay as they are.'}
        confirmLabel={blocked ? 'Unblock' : 'Block'}
        danger={!blocked}
        onClose={() => setBlocking(false)}
        onConfirm={() => {
          dispatch(setCustomerStatus({ id: c.id, status: blocked ? 'active' : 'blocked' }));
          dispatch(notify({ message: blocked ? `${c.name} unblocked · they can book again` : `${c.name} blocked · they can’t log in or book`, severity: blocked ? 'success' : 'info' }));
        }}
      />
      <FormDialog
        open={rewards}
        title="Add or remove rewards"
        submitLabel="Save"
        maxWidth="xs"
        submitDisabled={!Number.isInteger(delta) || delta === 0}
        onClose={() => setRewards(false)}
        onSubmit={() => {
          dispatch(adjustRewards({ id: c.id, amount: delta }));
          dispatch(notify({ message: `${delta > 0 ? 'Added' : 'Removed'} ${inr(Math.abs(delta))} rewards · ${c.name}` }));
          setAmount('');
          setRewards(false);
        }}
      >
        <TextField
          label="Amount (₹)"
          value={amount}
          onChange={e => setAmount(e.target.value.replace(/[^\d-]/g, ''))}
          helperText="Use a minus sign to remove, e.g. -50"
          autoFocus
        />
      </FormDialog>
    </>
  );
}
