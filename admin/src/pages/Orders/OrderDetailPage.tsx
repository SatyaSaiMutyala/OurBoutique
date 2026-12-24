import { Alert, Box, Button, Grid, MenuItem, Stack, Step, StepLabel, Stepper, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ConfirmDialog, FormDialog, InfoRow, OrderStatusChip, PageHeader, SectionCard } from '../../components/common';
import { MEASUREMENT_FIELDS, ORDER_STATUSES, formatInches, type OrderStatus } from '../../contract';
import { cancelOrder, changeOrderStatus, deliverOrder, markBalancePaid } from '../../store/actions';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { assignOrderAgent, rescheduleVisit } from '../../store/slices/orders';
import { notify } from '../../store/slices/ui';
import { colors } from '../../theme';
import { DEMO_TODAY, dateLabel, dateTimeLabel, inr, phoneLabel } from '../../utils/format';
import { ORDER_STATUS_LABEL, advancePaid, paidOnline, quoteOf, walletCreditOf } from '../../utils/orders';
import NotFoundPage from '../NotFound/NotFoundPage';
import { paymentState } from './paymentState';

const STEPS = ['Booked', 'Visit & measurements', 'Advance paid', 'Stitching', 'Out for delivery', 'Delivered'];
const stepOf = (s: OrderStatus) =>
  ({ request: 0, accepted: 1, awaitingPayment: 2, fabricCollected: 3, cutting: 3, stitching: 3, qualityCheck: 3, ready: 4, outForDelivery: 5, delivered: 6, rejected: -1, cancelled: -1 })[s];

export default function OrderDetailPage() {
  const { id = '' } = useParams();
  const dispatch = useAppDispatch();
  const o = useAppSelector(s => s.orders.find(x => x.id === id));
  const boutique = useAppSelector(s => s.boutiques.find(b => b.id === o?.boutiqueId));
  const customer = useAppSelector(s => s.customers.find(c => c.id === o?.customerId));
  const agents = useAppSelector(s => s.agents);
  const settings = useAppSelector(s => s.settings);
  const [statusOpen, setStatusOpen] = useState(false);
  const [status, setStatus] = useState<OrderStatus>('request');
  const [cancelOpen, setCancelOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [visitOpen, setVisitOpen] = useState(false);
  const [visit, setVisit] = useState({ date: '', time: '' });

  if (!o) return <NotFoundPage />;
  const q = quoteOf(o);
  const closed = o.status === 'cancelled' || o.status === 'rejected';
  const canCancel = !closed && o.status !== 'delivered';
  const canReschedule = o.status === 'request' || o.status === 'accepted';
  const balancePaid = !!o.balance?.paidOn;
  const step = stepOf(o.status);
  const refund = paidOnline(o);

  return (
    <>
      <PageHeader
        backTo="/orders"
        title={
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <span>Order {o.id}</span>
            <OrderStatusChip status={o.status} />
          </Stack>
        }
        subtitle={`Booked ${dateTimeLabel(o.createdOn)} · ${o.fastrack ? 'Fastrack 24 hrs' : 'Standard delivery'}`}
        actions={
          <>
            {canReschedule && <Button variant="outlined" onClick={() => { setVisit({ date: o.visit.date, time: o.visit.time }); setVisitOpen(true); }}>Reschedule visit</Button>}
            {!closed && <Button variant="outlined" onClick={() => { setStatus(o.status); setStatusOpen(true); }}>Change status</Button>}
            {canCancel && <Button variant="outlined" color="error" onClick={() => { setReason(''); setCancelOpen(true); }}>Cancel order</Button>}
          </>
        }
      />

      {closed ? (
        <Alert severity="warning" sx={{ mb: 2.5 }}>
          {ORDER_STATUS_LABEL[o.status]}{o.cancelReason ? ` — ${o.cancelReason}` : ''}{o.refunded ? ` · ${inr(o.refunded)} refunded` : ''}
        </Alert>
      ) : (
        <Box sx={{ mb: 3, overflowX: 'auto' }}>
          <Stepper activeStep={step} alternativeLabel sx={{ minWidth: 640 }}>
            {STEPS.map(l => <Step key={l}><StepLabel>{l}</StepLabel></Step>)}
          </Stepper>
        </Box>
      )}

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 7 }}>
          <Stack spacing={2.5}>
            <SectionCard title="Items" padded={false}>
              <Table size="small">
                <TableHead>
                  <TableRow><TableCell>Item</TableCell><TableCell>For</TableCell><TableCell>Design</TableCell><TableCell align="right">Price</TableCell></TableRow>
                </TableHead>
                <TableBody>
                  {o.items.map((it, i) => (
                    <TableRow key={i}>
                      <TableCell><b>{it.name}</b></TableCell>
                      <TableCell>{it.person}</TableCell>
                      <TableCell>{it.designName ?? '–'}</TableCell>
                      <TableCell align="right">{inr(it.price)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </SectionCard>

            <SectionCard title="Bill & split" subtitle={step >= 2 || o.status === 'delivered' ? 'Final bill (fixed at the home visit)' : 'Estimate — the tailor fixes the final bill at the home visit'}>
              {q.customerLines.map(l => <InfoRow key={l.label} label={l.label} value={l.amount ? inr(l.amount) : 'Free'} />)}
              {o.coupon && <InfoRow label={`Coupon ${o.coupon.code}`} value={`− ${inr(o.coupon.amount)}`} />}
              <InfoRow label={<b>Customer pays</b>} value={<b>{inr(q.customerTotal)}</b>} />
              <InfoRow label={`Advance (${settings.advancePct}%) after measurements`} value={inr(q.advance)} />
              <InfoRow label="Balance at delivery" value={inr(q.balance)} />
              <Box sx={{ mt: 1.5, p: 1.5, borderRadius: 2, bgcolor: colors.tint }}>
                <InfoRow label="Order value (boutique’s quote)" value={inr(q.orderValue)} />
                <InfoRow label={`Our commission (${settings.commissionPct}%)`} value={inr(q.commission)} />
                <InfoRow label="Boutique earns" value={inr(q.partnerEarning)} />
                {o.status === 'delivered' && <InfoRow label="Added to the boutique’s wallet" value={inr(walletCreditOf(o))} />}
              </Box>
            </SectionCard>

            <SectionCard title="Measurements" subtitle={o.measurements ? `Taken by ${o.measurements.takenBy} · ${o.measurements.takenOn}` : undefined} padded={!o.measurements}>
              {o.measurements ? (
                <Box sx={{ overflowX: 'auto' }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow><TableCell>Measurement (in)</TableCell>{o.measurements.people.map(p => <TableCell key={p.person} align="right">{p.person}</TableCell>)}</TableRow>
                    </TableHead>
                    <TableBody>
                      {MEASUREMENT_FIELDS.map((f, i) => (
                        <TableRow key={f}><TableCell>{f}</TableCell>{o.measurements!.people.map(p => <TableCell key={p.person} align="right">{formatInches(p.values[i])}</TableCell>)}</TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Box>
              ) : (
                <Typography color="text.secondary">Not taken yet — the tailor measures everyone at the home visit.</Typography>
              )}
            </SectionCard>
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <Stack spacing={2.5}>
            <SectionCard title="Payment">
              <Typography sx={{ fontWeight: 700, mb: 1 }}>{paymentState(o)}</Typography>
              <InfoRow label="Advance" value={advancePaid(o) ? `${inr(q.advance)} · ${o.advanceMethod} · ${dateTimeLabel(o.advancePaidOn)}` : o.status === 'awaitingPayment' ? 'Waiting for the customer' : '–'} />
              <InfoRow
                label="Balance"
                value={balancePaid ? `${inr(q.balance)} · ${o.balance!.method === 'cash' ? 'cash' : 'online'} · ${dateTimeLabel(o.balance!.paidOn)}` : o.status === 'outForDelivery' ? 'Due now' : 'At delivery'}
              />
              {o.status === 'outForDelivery' && !balancePaid && (
                <Stack direction="row" spacing={1} sx={{ mt: 2, flexWrap: 'wrap', gap: 1 }}>
                  <Button variant="contained" onClick={() => dispatch(markBalancePaid(o.id, 'online'))}>Mark paid online</Button>
                  <Button variant="outlined" disabled={!settings.cashOnDelivery} onClick={() => dispatch(markBalancePaid(o.id, 'cash'))}>Mark cash collected</Button>
                  {!settings.cashOnDelivery && <Typography variant="caption" color="text.secondary">Cash at delivery is turned off in Settings.</Typography>}
                </Stack>
              )}
              {o.status === 'outForDelivery' && balancePaid && (
                <Button sx={{ mt: 2 }} variant="contained" color="success" onClick={() => dispatch(deliverOrder(o.id))}>
                  Mark delivered · credit {inr(walletCreditOf({ ...o, status: 'delivered' }))}
                </Button>
              )}
            </SectionCard>

            <SectionCard title="Home visit">
              <InfoRow label="Date" value={`${dateLabel(o.visit.date)}${o.visit.date === DEMO_TODAY ? ' (today)' : ''}`} />
              <InfoRow label="Time" value={o.visit.time} />
              <InfoRow label="Visit code" value={o.visit.code} />
              <InfoRow label="Address" value={o.visit.address} />
            </SectionCard>

            <SectionCard title="Customer">
              <InfoRow label="Name" value={customer ? <Link to={`/customers/${customer.id}`}>{customer.name}</Link> : o.customerName} />
              <InfoRow label="Mobile" value={customer ? phoneLabel(customer.phone) : '–'} />
            </SectionCard>

            <SectionCard title="Boutique">
              <InfoRow label="Boutique" value={boutique ? <Link to={`/boutiques/${boutique.id}`}>{boutique.name}</Link> : o.boutiqueId} />
              <InfoRow label="Tailor" value={boutique?.owner ?? '–'} />
              <InfoRow label="Mobile" value={boutique ? phoneLabel(boutique.phone) : '–'} />
            </SectionCard>

            {(o.status === 'ready' || o.status === 'outForDelivery') && (
              <SectionCard title="Delivery partner" subtitle="Optional — the boutique can also deliver itself">
                <TextField
                  select
                  fullWidth
                  label="Delivery partner"
                  value={o.deliveryAgentId ?? ''}
                  onChange={e => {
                    const agent = agents.find(a => a.id === e.target.value);
                    if (!agent) return;
                    dispatch(assignOrderAgent({ id: o.id, agentId: agent.id }));
                    dispatch(notify({ message: `${agent.name} assigned to ${o.id}` }));
                  }}
                >
                  {agents.filter(a => a.active || a.id === o.deliveryAgentId).map(a => <MenuItem key={a.id} value={a.id}>{a.name} · {a.area}</MenuItem>)}
                </TextField>
              </SectionCard>
            )}
          </Stack>
        </Grid>
      </Grid>

      <FormDialog
        open={statusOpen}
        title={`Change status of ${o.id}`}
        submitLabel="Change status"
        maxWidth="xs"
        submitDisabled={status === o.status}
        onClose={() => setStatusOpen(false)}
        onSubmit={() => {
          dispatch(changeOrderStatus(o.id, status));
          setStatusOpen(false);
        }}
      >
        <Typography variant="body2" color="text.secondary">
          Use this only to fix a stuck order — the customer and boutique apps move orders on their own. To deliver, record the balance first; to cancel, use Cancel order.
        </Typography>
        <TextField select label="New status" value={status} onChange={e => setStatus(e.target.value as OrderStatus)}>
          {ORDER_STATUSES.filter(s => s !== 'delivered' && s !== 'cancelled' && s !== 'rejected').map(s => <MenuItem key={s} value={s}>{ORDER_STATUS_LABEL[s]}</MenuItem>)}
        </TextField>
      </FormDialog>

      <ConfirmDialog
        open={cancelOpen}
        title={`Cancel ${o.id}?`}
        message={refund ? `${inr(refund)} the customer paid online is refunded to their payment method.` : 'Nothing was paid, so there is nothing to refund.'}
        confirmLabel="Cancel order"
        danger
        confirmDisabled={reason.trim().length < 5}
        onClose={() => setCancelOpen(false)}
        onConfirm={() => dispatch(cancelOrder(o.id, reason.trim()))}
      >
        <TextField label="Reason (shown to the customer and boutique)" value={reason} onChange={e => setReason(e.target.value)} multiline minRows={2} autoFocus />
      </ConfirmDialog>

      <FormDialog
        open={visitOpen}
        title="Reschedule home visit"
        submitLabel="Save"
        maxWidth="xs"
        submitDisabled={!visit.date || visit.date < DEMO_TODAY}
        onClose={() => setVisitOpen(false)}
        onSubmit={() => {
          dispatch(rescheduleVisit({ id: o.id, ...visit }));
          dispatch(notify({ message: `${o.id}: visit moved to ${dateLabel(visit.date)}, ${visit.time}` }));
          setVisitOpen(false);
        }}
      >
        <TextField type="date" label="Date" value={visit.date} onChange={e => setVisit(v => ({ ...v, date: e.target.value }))} slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: DEMO_TODAY } }} />
        <TextField select label="Time slot" value={visit.time} onChange={e => setVisit(v => ({ ...v, time: e.target.value }))}>
          {[...new Set([...settings.visitSlots, o.visit.time])].map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
        </TextField>
      </FormDialog>
    </>
  );
}
