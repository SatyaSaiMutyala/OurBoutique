import { Alert, Box, Button, Grid, MenuItem, Stack, Step, StepLabel, Stepper, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useGetOrderQuery, useListAgentsQuery, useOrderActionMutation, type OrderAction } from '../../api';
import type { ApiFailure } from '../../api/baseQuery';
import { ConfirmDialog, FormDialog, InfoRow, OrderStatusChip, PageHeader, SectionCard, Thumb } from '../../components/common';
import { PageLoader } from '../../components/layout/PageLoader';
import { LiveTripMap } from '../../components/maps/LiveTripMap';
import { MEASUREMENT_FIELDS, WORK_STATUSES, formatInches, isWorkStatus, type OrderStatus, type OrderView, type WorkStatus } from '../../contract';
import { useAppSelector } from '../../store/hooks';
import { colors } from '../../theme';
import { dateLabel, dateTimeLabel, inr, phoneLabel } from '../../utils/format';
import { photoSrc } from '../../utils/photos';
import { ORDER_STATUS_LABEL } from '../../utils/orders';
import NotFoundPage from '../NotFound/NotFoundPage';
import { refundableOfOrder } from '../../components/money/paymentLabels';
import { OrderPayments } from '../../components/money/payments';
import { paymentState, walletCreditOfView } from './paymentState';

const STEPS = ['Booked', 'Visit & measurements', 'Advance paid', 'Stitching', 'Out for delivery', 'Delivered'];
const stepOf = (s: OrderStatus) =>
  ({ request: 0, accepted: 1, awaitingPayment: 2, fabricCollected: 3, cutting: 3, stitching: 3, qualityCheck: 3, ready: 4, outForDelivery: 5, delivered: 6, rejected: -1, cancelled: -1 })[s];

const BY_LABEL = { customer: 'Customer', partner: 'Boutique', admin: 'Admin', system: 'System' } as const;

/** Today in India, for the reschedule date picker. */
const todayIst = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

function LoadFailed({ onRetry }: { onRetry: () => void }) {
  return (
    <SectionCard title="We couldn’t load this order">
      <Typography color="text.secondary" sx={{ mb: 2 }}>Please check the connection and try again.</Typography>
      <Button variant="contained" onClick={onRetry}>Try again</Button>
    </SectionCard>
  );
}

export default function OrderDetailPage() {
  const { id = '' } = useParams();
  const query = useGetOrderQuery(id, { refetchOnMountOrArgChange: true });
  if (query.isLoading) return <PageLoader />;
  if (!query.data) return query.error && (query.error as ApiFailure).status !== 404 ? <LoadFailed onRetry={() => void query.refetch()} /> : <NotFoundPage />;
  return <OrderDetail o={query.data} />;
}

function OrderDetail({ o }: { o: OrderView }) {
  const settings = useAppSelector(s => s.settings);
  const [act, acting] = useOrderActionMutation();
  const needsAgents = o.status === 'ready' || o.status === 'outForDelivery';
  // Our delivery partners switched off (Settings): the boutique delivers, nobody to choose.
  const partnersOn = settings.deliveryPartners;
  const agents = useListAgentsQuery({ active: 'yes', limit: 100 }, { skip: !needsAgents || !partnersOn });
  const [stageOpen, setStageOpen] = useState(false);
  const [stage, setStage] = useState<WorkStatus>('fabricCollected');
  const [cancelOpen, setCancelOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [visitOpen, setVisitOpen] = useState(false);
  const [visit, setVisit] = useState({ date: '', time: '' });

  /** One call; the snackbar says what happened (or why not). Resolves true when it worked. */
  const run = async (action: OrderAction) => {
    try {
      await act({ id: o.id, ...action }).unwrap();
      return true;
    } catch {
      return false;
    }
  };

  const bill = o.bill;
  const closed = o.status === 'cancelled' || o.status === 'rejected';
  const canCancel = !closed && o.status !== 'delivered';
  const canReschedule = o.status === 'request' || o.status === 'accepted';
  const balancePaid = !!o.balancePayment?.paidAt;
  const step = stepOf(o.status);
  const refund = refundableOfOrder(o.payments);
  const earning = o.earning;
  const today = todayIst();
  const busy = acting.isLoading;
  const agentList = agents.data?.items ?? [];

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
        subtitle={`Booked ${dateTimeLabel(o.createdAt)} · ${o.fastrack ? 'Fastrack 24 hrs' : 'Standard delivery'}`}
        actions={
          <>
            {o.status === 'request' && (
              <>
                <Button variant="contained" disabled={busy} onClick={() => void run({ action: 'accept' })}>Accept for the boutique</Button>
                <Button variant="outlined" color="error" disabled={busy} onClick={() => { setReason(''); setRejectOpen(true); }}>Reject</Button>
              </>
            )}
            {canReschedule && <Button variant="outlined" onClick={() => { setVisit({ date: o.visit.date, time: o.visit.time }); setVisitOpen(true); }}>Reschedule visit</Button>}
            {isWorkStatus(o.status) && <Button variant="outlined" onClick={() => { setStage(o.status as WorkStatus); setStageOpen(true); }}>Change stage</Button>}
            {canCancel && <Button variant="outlined" color="error" onClick={() => { setReason(''); setCancelOpen(true); }}>Cancel order</Button>}
          </>
        }
      />

      {closed ? (
        <Alert severity="warning" sx={{ mb: 2.5 }}>
          {ORDER_STATUS_LABEL[o.status]}{o.cancelledBy ? ` by the ${BY_LABEL[o.cancelledBy].toLowerCase()}` : ''}{o.cancelReason ? ` — ${o.cancelReason}` : ''}{o.refunded ? ` · ${inr(o.refunded)} refunded` : ''}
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
            {o.trip && !o.trip.endedAt && (
              <SectionCard title="Live trip" subtitle={`${o.trip.kind === 'visit' ? 'Going for the home visit' : 'Delivering the order'} · started ${dateTimeLabel(o.trip.startedAt)}`}>
                <LiveTripMap orderId={o.id} boutique={o.boutique.name} customer={o.customer.name} trip={o.trip} pin={o.visit.pin ?? null} />
              </SectionCard>
            )}
            <SectionCard title="Items" subtitle={o.notes ? `Note: ${o.notes}` : undefined} padded={false}>
              <Table size="small">
                <TableHead>
                  <TableRow><TableCell>Item</TableCell><TableCell>For</TableCell><TableCell>Design</TableCell><TableCell align="right">Price</TableCell></TableRow>
                </TableHead>
                <TableBody>
                  {o.items.map(it => (
                    <TableRow key={it.id}>
                      <TableCell><b>{it.name}</b></TableCell>
                      <TableCell>{it.person}</TableCell>
                      <TableCell>{it.designName}</TableCell>
                      <TableCell align="right">{it.awaitingQuote ? 'Priced at the visit' : inr(it.price)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {o.referencePhoto && (
                <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', p: 2 }}>
                  <Thumb src={photoSrc(o.referencePhoto)} name="Reference" size={56} />
                  <Typography variant="body2" color="text.secondary">Reference photo from the customer</Typography>
                </Stack>
              )}
            </SectionCard>

            <SectionCard title="Bill & split" subtitle={bill.final ? 'Final bill (fixed at the home visit)' : 'Estimate — the tailor fixes the final bill at the home visit'}>
              <InfoRow label="Stitching" value={inr(bill.stitching)} />
              <InfoRow label="Home visit" value={bill.homeVisit - bill.visitWaiver > 0 ? inr(bill.homeVisit - bill.visitWaiver) : 'Free'} />
              {bill.fastrack > 0 && <InfoRow label="Fastrack 24 hrs" value={inr(bill.fastrack)} />}
              {o.coupon && <InfoRow label={`Coupon ${o.coupon.code}`} value={`− ${inr(o.coupon.amount)}`} />}
              <InfoRow label={<b>Customer pays</b>} value={<b>{inr(bill.customerTotal)}</b>} />
              <InfoRow label={`Advance (${settings.advancePct}%) after measurements`} value={inr(bill.advance)} />
              <InfoRow label="Balance at delivery" value={inr(bill.balance)} />
              {earning && (
                <Box sx={{ mt: 1.5, p: 1.5, borderRadius: 2, bgcolor: colors.tint }}>
                  {earning.bookingNo !== null && <InfoRow label="Boutique’s booking no." value={`#${earning.bookingNo}${earning.freeBooking ? ' · free booking' : ''}`} />}
                  <InfoRow label={`Our commission (${earning.commissionPct}%)`} value={inr(earning.commission)} />
                  <InfoRow label="Boutique earns" value={inr(earning.partnerEarning)} />
                  {o.status === 'delivered' && <InfoRow label="Added to the boutique’s wallet" value={inr(walletCreditOfView(o))} />}
                  {earning.bookingNo === null && <Typography variant="caption" color="text.secondary">Commission is fixed when the boutique accepts.</Typography>}
                </Box>
              )}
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
                  {o.fabricNote && <Typography variant="body2" sx={{ p: 2 }}>Fabric: {o.fabricNote}</Typography>}
                </Box>
              ) : (
                <Typography color="text.secondary">Not taken yet — the tailor measures everyone at the home visit.</Typography>
              )}
            </SectionCard>

            <SectionCard title="History" padded={false}>
              <Table size="small">
                <TableBody>
                  {o.timeline.map((t, i) => (
                    <TableRow key={i}>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>{dateTimeLabel(t.at)}</TableCell>
                      <TableCell><b>{ORDER_STATUS_LABEL[t.status]}</b>{t.note ? <Typography variant="caption" color="text.secondary" component="div">{t.note}</Typography> : null}</TableCell>
                      <TableCell align="right">{BY_LABEL[t.by]}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </SectionCard>
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <Stack spacing={2.5}>
            <SectionCard title="Payment">
              <Typography sx={{ fontWeight: 700, mb: 1 }}>{paymentState(o)}</Typography>
              <InfoRow
                label="Advance"
                value={o.advancePayment ? `${inr(bill.advance)} · ${o.advancePayment.method} · ${dateTimeLabel(o.advancePayment.paidAt)}` : o.status === 'awaitingPayment' ? 'Waiting for the customer' : '–'}
              />
              <InfoRow
                label="Balance"
                value={
                  balancePaid
                    ? `${inr(bill.balance)} · ${o.balancePayment!.method === 'cash' ? 'cash' : 'online'} · ${dateTimeLabel(o.balancePayment!.paidAt ?? undefined)}`
                    : o.balancePayment?.method === 'cash'
                      ? 'Cash at the door'
                      : o.status === 'outForDelivery'
                        ? 'Due now'
                        : 'At delivery'
                }
              />
              {o.status === 'awaitingPayment' && (
                <Button sx={{ mt: 2 }} variant="outlined" disabled={busy} onClick={() => void run({ action: 'advancePaid', via: 'Recorded by admin' })}>
                  Record advance {inr(bill.advance)} paid
                </Button>
              )}
              {o.status === 'outForDelivery' && !balancePaid && (
                <Stack direction="row" spacing={1} sx={{ mt: 2, flexWrap: 'wrap', gap: 1 }}>
                  <Button variant="contained" disabled={busy} onClick={() => void run({ action: 'balancePaid', method: 'online' })}>Mark paid online</Button>
                  <Button variant="outlined" disabled={busy || !settings.cashOnDelivery} onClick={() => void run({ action: 'balancePaid', method: 'cash' })}>Mark cash collected</Button>
                  {!settings.cashOnDelivery && <Typography variant="caption" color="text.secondary">Cash at delivery is turned off in Settings.</Typography>}
                </Stack>
              )}
              {o.status === 'outForDelivery' && balancePaid && (
                <Button sx={{ mt: 2 }} variant="contained" color="success" disabled={busy} onClick={() => void run({ action: 'delivered' })}>
                  Mark delivered · credit {inr(walletCreditOfView({ ...o, status: 'delivered' }))}
                </Button>
              )}
            </SectionCard>

            <SectionCard title="Payments & refunds" subtitle="Every payment try for this order">
              <OrderPayments payments={o.payments ?? []} />
            </SectionCard>

            <SectionCard title="Home visit">
              <InfoRow label="Date" value={`${dateLabel(o.visit.date)}${o.visit.date === today ? ' (today)' : ''}`} />
              <InfoRow label="Time" value={o.visit.time} />
              <InfoRow label="Visit code" value={o.visit.code ?? '–'} />
              <InfoRow label="Address" value={o.visit.address} />
            </SectionCard>

            <SectionCard title="Customer">
              <InfoRow label="Name" value={<Link to={`/customers/${o.customer.id}`}>{o.customer.name}</Link>} />
              <InfoRow label="Mobile" value={o.customer.phone ? phoneLabel(o.customer.phone) : '–'} />
            </SectionCard>

            <SectionCard title="Boutique">
              <InfoRow label="Boutique" value={<Link to={`/boutiques/${o.boutique.id}`}>{o.boutique.name}</Link>} />
              <InfoRow label="Tailor" value={o.boutique.ownerName} />
              <InfoRow label="Area" value={o.boutique.area} />
            </SectionCard>

            {needsAgents && (
              <SectionCard
                title="Delivery"
                subtitle={!partnersOn ? 'The boutique delivers it itself' : o.status === 'ready' ? 'Hand it over — the boutique can also deliver itself' : 'Optional — change the delivery partner'}
              >
                {o.delivery && <InfoRow label="Handed over" value={`${o.delivery.by === 'self' ? 'Boutique delivers itself' : o.delivery.agent?.name ?? 'Delivery partner'} · ${dateTimeLabel(o.delivery.at)}`} />}
                {partnersOn && <TextField
                  select
                  fullWidth
                  sx={{ mt: 1 }}
                  label="Delivery partner"
                  value={o.delivery?.agent?.id ?? ''}
                  disabled={busy}
                  onChange={e => void run({ action: o.status === 'ready' ? 'handover' : 'assignAgent', agentId: e.target.value } as OrderAction)}
                >
                  {[...agentList, ...(o.delivery?.agent && !agentList.some(a => a.id === o.delivery?.agent?.id) ? [o.delivery.agent] : [])].map(a => (
                    <MenuItem key={a.id} value={a.id}>{a.name} · {a.area}</MenuItem>
                  ))}
                </TextField>}
                {o.status === 'ready' && (
                  <Button sx={{ mt: 1.5 }} variant="outlined" disabled={busy} onClick={() => void run({ action: 'handover', agentId: null })}>
                    Boutique delivers itself
                  </Button>
                )}
              </SectionCard>
            )}
          </Stack>
        </Grid>
      </Grid>

      <FormDialog
        open={stageOpen}
        title={`Change stage of ${o.id}`}
        submitLabel="Change stage"
        maxWidth="xs"
        submitDisabled={stage === o.status || busy}
        onClose={() => setStageOpen(false)}
        onSubmit={async () => {
          if (await run({ action: 'stage', status: stage })) setStageOpen(false);
        }}
      >
        <Typography variant="body2" color="text.secondary">
          Use this only to fix a stuck order — the boutique moves its stages in the partner app. To deliver, hand it over; to cancel, use Cancel order.
        </Typography>
        <TextField select label="Stage" value={stage} onChange={e => setStage(e.target.value as WorkStatus)}>
          {WORK_STATUSES.map(s => <MenuItem key={s} value={s}>{ORDER_STATUS_LABEL[s]}</MenuItem>)}
        </TextField>
      </FormDialog>

      <ConfirmDialog
        open={rejectOpen}
        title={`Reject ${o.id} for the boutique?`}
        message="The customer is told the boutique can’t take it, and can book another boutique. Nothing was paid."
        confirmLabel="Reject"
        danger
        confirmDisabled={reason.trim().length < 3}
        onClose={() => setRejectOpen(false)}
        onConfirm={() => void run({ action: 'reject', reason: reason.trim() })}
      >
        <TextField label="Reason (shown to the customer)" value={reason} onChange={e => setReason(e.target.value)} multiline minRows={2} autoFocus />
      </ConfirmDialog>

      <ConfirmDialog
        open={cancelOpen}
        title={`Cancel ${o.id}?`}
        message={refund ? `${inr(refund)} the customer paid goes back to their payment method (a cash or recorded payment is only recorded — give it back yourself).` : 'Nothing was paid, so there is nothing to refund.'}
        confirmLabel="Cancel order"
        danger
        confirmDisabled={reason.trim().length < 5}
        onClose={() => setCancelOpen(false)}
        onConfirm={() => void run({ action: 'cancel', reason: reason.trim() })}
      >
        <TextField label="Reason (shown to the customer and boutique)" value={reason} onChange={e => setReason(e.target.value)} multiline minRows={2} autoFocus />
      </ConfirmDialog>

      <FormDialog
        open={visitOpen}
        title="Reschedule home visit"
        submitLabel="Save"
        maxWidth="xs"
        submitDisabled={!visit.date || visit.date < today || busy}
        onClose={() => setVisitOpen(false)}
        onSubmit={async () => {
          if (await run({ action: 'reschedule', ...visit })) setVisitOpen(false);
        }}
      >
        <TextField type="date" label="Date" value={visit.date} onChange={e => setVisit(v => ({ ...v, date: e.target.value }))} slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: today } }} />
        <TextField select label="Time slot" value={visit.time} onChange={e => setVisit(v => ({ ...v, time: e.target.value }))}>
          {[...new Set([...settings.visitSlots, o.visit.time])].map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
        </TextField>
      </FormDialog>
    </>
  );
}
