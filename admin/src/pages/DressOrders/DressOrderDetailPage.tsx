import { Alert, Box, Button, Grid, MenuItem, Stack, Step, StepLabel, Stepper, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDressOrderActionMutation, useGetDressOrderQuery, type DressOrderAction } from '../../api';
import type { ApiFailure } from '../../api/baseQuery';
import { ConfirmDialog, DressOrderStatusChip, InfoRow, PageHeader, SectionCard, Thumb } from '../../components/common';
import { PageLoader } from '../../components/layout/PageLoader';
import { OrderPayments } from '../../components/money/payments';
import { refundable } from '../../contract';
import { dateTimeLabel, inr, phoneLabel } from '../../utils/format';
import { photoSrc } from '../../utils/photos';
import NotFoundPage from '../NotFound/NotFoundPage';
import { useAgents } from '../Agents/useAgents';
import { useAppSelector } from '../../store/hooks';

const STEPS = ['Paid', 'Packed by boutiques', 'Picked up', 'Delivered'];
const STEP = { unpaid: 0, placed: 1, packed: 2, shipped: 3, delivered: 4, cancelled: -1 } as const;
const NEXT: Partial<Record<keyof typeof STEP, [string, DressOrderAction]>> = {
  placed: ['Mark packed (for the boutiques)', { action: 'packed' }],
  packed: ['Mark picked up', { action: 'pickedUp' }],
  shipped: ['Mark delivered', { action: 'delivered' }],
};

function LoadFailed({ onRetry }: { onRetry: () => void }) {
  return (
    <SectionCard title="We couldn’t load this order">
      <Typography color="text.secondary" sx={{ mb: 2 }}>Please check the connection and try again.</Typography>
      <Button variant="contained" onClick={onRetry}>Try again</Button>
    </SectionCard>
  );
}

export default function DressOrderDetailPage() {
  const { id = '' } = useParams();
  const query = useGetDressOrderQuery(id, { refetchOnMountOrArgChange: true });
  // Our delivery partners switched off (Settings): the boutique delivers, nobody to assign.
  const partnersOn = useAppSelector(s => s.settings.deliveryPartners);
  const agents = useAgents(!partnersOn);
  const [act, acting] = useDressOrderActionMutation();
  const [cancelling, setCancelling] = useState(false);
  const [reason, setReason] = useState('');
  if (query.isLoading) return <PageLoader />;
  const o = query.data;
  if (!o) return query.error && (query.error as ApiFailure).status !== 404 ? <LoadFailed onRetry={() => void query.refetch()} /> : <NotFoundPage />;
  const open = o.status === 'placed' || o.status === 'packed' || o.status === 'shipped';
  const next = NEXT[o.status];
  const paidBack = (o.payments ?? []).reduce((t, p) => t + refundable(p), 0);

  return (
    <>
      <PageHeader
        backTo="/dress-orders"
        title={<Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}><span>Dress order {o.id}</span><DressOrderStatusChip status={o.status} /></Stack>}
        subtitle={o.placedAt ? `Placed ${dateTimeLabel(o.placedAt)}${o.paidWith ? ` · paid with ${o.paidWith}` : ''}` : `Checkout started ${dateTimeLabel(o.createdAt)} · not paid`}
        actions={
          open && (
            <>
              {next && <Button variant="contained" disabled={acting.isLoading} onClick={() => void act({ id: o.id, ...next[1] })}>{next[0]}</Button>}
              <Button variant="outlined" color="error" onClick={() => { setReason(''); setCancelling(true); }}>Cancel & refund</Button>
            </>
          )
        }
      />
      {o.status === 'cancelled' ? (
        <Alert severity="warning" sx={{ mb: 2.5 }}>Cancelled{o.cancelReason ? `: ${o.cancelReason}` : ''}{o.refunded ? ` · ${inr(o.refunded)} refunded` : ''}</Alert>
      ) : o.status === 'unpaid' ? (
        <Alert severity="info" sx={{ mb: 2.5 }}>The customer opened the checkout but didn’t pay. Nothing was taken from stock.</Alert>
      ) : (
        <Box sx={{ mb: 3, overflowX: 'auto' }}>
          <Stepper activeStep={STEP[o.status]} alternativeLabel sx={{ minWidth: 520 }}>
            {STEPS.map(l => <Step key={l}><StepLabel>{l}</StepLabel></Step>)}
          </Stepper>
        </Box>
      )}
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 7 }}>
          <Stack spacing={2.5}>
            <SectionCard title="Dresses" padded={false}>
              <Box sx={{ overflowX: 'auto' }}>
                <Table size="small">
                  <TableHead>
                    <TableRow><TableCell>Dress</TableCell><TableCell>Boutique</TableCell><TableCell>Size</TableCell><TableCell align="right">Qty</TableCell><TableCell align="right">Customer paid</TableCell><TableCell align="right">Boutique gets</TableCell><TableCell>Packed</TableCell></TableRow>
                  </TableHead>
                  <TableBody>
                    {o.lines.map(l => (
                      <TableRow key={l.id}>
                        <TableCell>
                          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                            <Thumb src={photoSrc(l.photo)} name={l.name} size={32} />
                            <b>{l.name}</b>
                          </Stack>
                        </TableCell>
                        <TableCell><Link to={`/boutiques/${l.boutique.id}`}>{l.boutique.name}</Link></TableCell>
                        <TableCell>{l.size}</TableCell>
                        <TableCell align="right">{l.qty}</TableCell>
                        <TableCell align="right">{inr(l.price * l.qty)}</TableCell>
                        <TableCell align="right">{inr((l.vendorPrice ?? 0) * l.qty)}</TableCell>
                        <TableCell>{l.packedAt ? dateTimeLabel(l.packedAt) : '–'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            </SectionCard>
            <SectionCard title="Money">
              <InfoRow label="Customer paid (free delivery)" value={inr(o.total)} />
              <InfoRow label="Boutiques get" value={inr(o.earning ?? 0)} />
              <InfoRow label="Our commission" value={inr(o.commission ?? 0)} />
              <InfoRow label="Wallets credited" value={o.status === 'delivered' ? 'Yes, on delivery' : 'On delivery'} />
            </SectionCard>
            <SectionCard title="Payments & refunds">
              <OrderPayments payments={o.payments ?? []} />
            </SectionCard>
          </Stack>
        </Grid>
        <Grid size={{ xs: 12, md: 5 }}>
          <Stack spacing={2.5}>
            {partnersOn && <SectionCard title="Delivery partner" subtitle="Assign before pickup">
              <TextField
                select
                fullWidth
                label="Delivery partner"
                value={o.agent?.id ?? ''}
                disabled={o.status !== 'placed' && o.status !== 'packed'}
                onChange={e => void act({ id: o.id, action: 'assignAgent', agentId: e.target.value })}
              >
                {agents.filter(a => a.active || a.id === o.agent?.id).map(a => <MenuItem key={a.id} value={a.id}>{a.name} · {a.area}</MenuItem>)}
              </TextField>
            </SectionCard>}
            <SectionCard title="Customer">
              <InfoRow label="Name" value={o.customer.id ? <Link to={`/customers/${o.customer.id}`}>{o.customer.name}</Link> : o.customer.name} />
              <InfoRow label="Mobile" value={o.customer.phone ? phoneLabel(o.customer.phone) : '–'} />
              <InfoRow label="Deliver to" value={o.address} />
              {o.shippedAt && <InfoRow label="Picked up" value={dateTimeLabel(o.shippedAt)} />}
              {o.deliveredAt && <InfoRow label="Delivered" value={dateTimeLabel(o.deliveredAt)} />}
            </SectionCard>
          </Stack>
        </Grid>
      </Grid>
      <ConfirmDialog
        open={cancelling}
        title={`Cancel ${o.id}?`}
        message={`${inr(paidBack)} is refunded to the customer and the pieces go back into stock.`}
        confirmLabel="Cancel & refund"
        danger
        confirmDisabled={reason.trim().length < 3}
        onClose={() => setCancelling(false)}
        onConfirm={() => void act({ id: o.id, action: 'cancel', reason: reason.trim() })}
      >
        <TextField label="Reason" value={reason} onChange={e => setReason(e.target.value)} autoFocus />
      </ConfirmDialog>
    </>
  );
}
