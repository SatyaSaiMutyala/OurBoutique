import { Button, Grid, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from '@mui/material';
import { useMemo, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { useAdjustRewardsMutation, useGetCustomerQuery, useListCustomersQuery, useListDressOrdersQuery, useListOrdersQuery, useUpdateCustomerMutation } from '../../api';
import { useAccess } from '../../access/access';
import type { ApiFailure } from '../../api/baseQuery';
import { ActiveChip, ConfirmDialog, DressOrderStatusChip, FormDialog, InfoRow, OrderStatusChip, PageHeader, SectionCard, Thumb } from '../../components/common';
import { LoadingRows, PageLoader } from '../../components/layout/PageLoader';
import { MEASUREMENT_FIELDS, formatInches, profileMeasurements, type DressOrderView, type OrderView } from '../../contract';
import { useAppSelector } from '../../store/hooks';
import { dateLabel, dateTimeLabel, inr, phoneLabel } from '../../utils/format';
import { dressItemsLabel } from '../../utils/orders';
import NotFoundPage from '../NotFound/NotFoundPage';
import { CustomerFormDialog } from './CustomerFormDialog';
import { customerName, useSampleActivity } from './customerData';

/** The API answered with an error other than "not found" (e.g. no connection): the snackbar already said why. */
const NO_ORDERS: OrderView[] = [];
const NO_DRESS_ORDERS: DressOrderView[] = [];

function LoadFailed({ onRetry }: { onRetry: () => void }) {
  return (
    <SectionCard title="We couldn’t load this customer">
      <Typography color="text.secondary" sx={{ mb: 2 }}>Please check the connection and try again.</Typography>
      <Button variant="contained" onClick={onRetry}>Try again</Button>
    </SectionCard>
  );
}
/**
 * Global search and dress orders still use the sample customer ids ("c-priya") until their phases.
 * Those links find the real customer by mobile number and open her page.
 */
function SampleLink({ phone }: { phone: string }) {
  const found = useListCustomersQuery({ search: phone, limit: 1 });
  if (found.isLoading) return <PageLoader />;
  const c = found.data?.items.find(x => x.phone === phone);
  return c ? <Navigate to={`/customers/${c.id}`} replace /> : <NotFoundPage />;
}

export default function CustomerDetailPage() {
  const { id = '' } = useParams();
  const sampleLink = useAppSelector(s => s.customers.find(x => x.id === id));
  if (sampleLink) return <SampleLink phone={sampleLink.phone} />;
  return <CustomerDetail key={id} id={id} />;
}

function CustomerDetail({ id }: { id: string }) {
  const navigate = useNavigate();
  const access = useAccess();
  const canOrders = access.can('orders');
  const canDressOrders = access.can('dressOrders');
  const customer = useGetCustomerQuery(id, { refetchOnMountOrArgChange: true });
  const [updateCustomer, updating] = useUpdateCustomerMutation();
  const activityOf = useSampleActivity();
  const c = customer.data;
  const activity = useMemo(() => (c ? activityOf(c.phone) : undefined), [activityOf, c]);
  const orderList = useListOrdersQuery({ customerId: id, limit: 100 }, { refetchOnMountOrArgChange: true, skip: !canOrders });
  const orders = orderList.data?.items ?? NO_ORDERS;
  const dressList = useListDressOrdersQuery({ customerId: id, limit: 100 }, { refetchOnMountOrArgChange: true, skip: !canDressOrders });
  const dressOrders = dressList.data?.items ?? NO_DRESS_ORDERS;
  const sample = activity?.sample;
  const measurements = useMemo(() => profileMeasurements(orders.map(o => ({ id: o.id, measurements: o.measurements ?? undefined }))), [orders]);
  const [editing, setEditing] = useState(false);
  const [takenPhone, setTakenPhone] = useState('');
  const [blocking, setBlocking] = useState(false);
  const [rewards, setRewards] = useState(false);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [adjust, adjusting] = useAdjustRewardsMutation();
  // Rewards are money: only admins with money.manage (super admins) change them.
  const canAdjust = access.can('money', 'edit');

  if (customer.isLoading) return <PageLoader />;
  if (!c) return customer.error && (customer.error as ApiFailure).status !== 404 ? <LoadFailed onRetry={() => void customer.refetch()} /> : <NotFoundPage />;
  const name = customerName(c);
  const blocked = c.status === 'blocked';
  const delta = Number(amount);

  return (
    <>
      <PageHeader
        backTo="/customers"
        title={
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <Thumb src={sample?.avatar} name={name} round size={44} />
            <span>{name}</span>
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
              <InfoRow label="Area" value={[c.area, c.city].filter(Boolean).join(', ') || '–'} />
              <InfoRow label="Referral code" value={c.referralCode ?? '–'} />
              <InfoRow label="Last login" value={c.lastLoginAt ? dateTimeLabel(c.lastLoginAt) : 'Not yet'} />
            </SectionCard>
            <SectionCard title="Rewards" action={canAdjust ? <Button size="small" onClick={() => setRewards(true)}>Add / remove</Button> : undefined}>
              <Typography sx={{ fontSize: 26, fontWeight: 800 }}>{inr(c.rewardsBalance ?? 0)}</Typography>
              <Typography variant="body2" color="text.secondary">From scratch cards and referrals · comes off her next booking</Typography>
            </SectionCard>
            <SectionCard title="Saved addresses">
              {c.addresses.length ? (
                c.addresses.map(a => (
                  <InfoRow
                    key={a.id}
                    label={a.isDefault ? `${a.label} · default` : a.label}
                    value={`${[a.flat, a.line1, a.area].filter(Boolean).join(', ')}, ${a.city} ${a.pincode}`}
                  />
                ))
              ) : (
                <Typography color="text.secondary">No saved address yet.</Typography>
              )}
            </SectionCard>
          </Stack>
        </Grid>
        <Grid size={{ xs: 12, md: 7 }}>
          <Stack spacing={2.5}>
            <SectionCard title={orderList.data ? `Tailoring orders (${orders.length})` : 'Tailoring orders'} padded={false}>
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
                          <Typography variant="caption" color="text.secondary" component="div">{o.title} · {dateLabel(o.createdAt)}</Typography>
                        </TableCell>
                        <TableCell>{o.boutique.name}</TableCell>
                        <TableCell align="right">{inr(o.bill.customerTotal)}</TableCell>
                        <TableCell><OrderStatusChip status={o.status} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : orderList.isFetching && !orderList.currentData ? (
                <LoadingRows label="Loading tailoring orders" />
              ) : (
                <Typography sx={{ p: 2.5 }} color="text.secondary">No tailoring orders yet.</Typography>
              )}
            </SectionCard>
            <SectionCard title={dressList.data ? `Dress orders (${dressOrders.length})` : 'Dress orders'} padded={false}>
              {dressOrders.length ? (
                <Table size="small">
                  <TableBody>
                    {dressOrders.map(o => (
                      <TableRow key={o.id} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(`/dress-orders/${o.id}`)}>
                        <TableCell>
                          <b>{o.id}</b>
                          <Typography variant="caption" color="text.secondary" component="div">{dressItemsLabel(o)} · {dateTimeLabel(o.placedAt ?? o.createdAt)}</Typography>
                        </TableCell>
                        <TableCell align="right">{inr(o.total)}</TableCell>
                        <TableCell><DressOrderStatusChip status={o.status} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : dressList.isFetching && !dressList.currentData ? (
                <LoadingRows label="Loading dress orders" />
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
          initial={{ name: c.name ?? '', phone: c.phone, email: c.email ?? '', area: c.area ?? '', city: c.city ?? 'Hyderabad' }}
          takenPhone={takenPhone}
          saving={updating.isLoading}
          onClose={() => setEditing(false)}
          onSave={async patch => {
            try {
              await updateCustomer({ id: c.id, ...patch }).unwrap();
              setEditing(false);
            } catch (e) {
              if ((e as ApiFailure).code === 'phone_taken') setTakenPhone(patch.phone);
            }
          }}
        />
      )}
      <ConfirmDialog
        open={blocking}
        title={blocked ? `Unblock ${name}?` : `Block ${name}?`}
        message={blocked ? 'They can log in and book again.' : 'They will be logged out and can’t log in, book or buy until you unblock them. Their orders stay as they are.'}
        confirmLabel={blocked ? 'Unblock' : 'Block'}
        danger={!blocked}
        onClose={() => setBlocking(false)}
        onConfirm={() => void updateCustomer({ id: c.id, status: blocked ? 'active' : 'blocked' })}
      />
      <FormDialog
        open={rewards}
        title="Add or remove rewards"
        submitLabel="Save"
        maxWidth="xs"
        submitDisabled={!Number.isInteger(delta) || delta === 0 || Math.abs(delta) > 10000 || delta < -(c.rewardsBalance ?? 0) || note.trim().length < 3 || adjusting.isLoading}
        onClose={() => setRewards(false)}
        onSubmit={() => {
          void adjust({ customerId: c.id, amount: delta, note: note.trim() })
            .unwrap()
            .then(() => {
              setAmount('');
              setNote('');
              setRewards(false);
            })
            .catch(() => undefined);
        }}
      >
        <TextField
          label="Amount (₹)"
          value={amount}
          onChange={e => setAmount(e.target.value.replace(/[^\d-]/g, ''))}
          helperText={delta < -(c.rewardsBalance ?? 0) ? `Her rewards are ${inr(c.rewardsBalance ?? 0)} · you can take at most that` : 'Use a minus sign to remove, e.g. -50 (at most ₹10,000)'}
          error={delta < -(c.rewardsBalance ?? 0)}
          autoFocus
        />
        <TextField label="Why" value={note} onChange={e => setNote(e.target.value.slice(0, 200))} helperText="She sees this with her rewards, e.g. Sorry for the late delivery" />
      </FormDialog>
    </>
  );
}
