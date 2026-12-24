import { Alert, Box, Button, Grid, MenuItem, Stack, Step, StepLabel, Stepper, Table, TableBody, TableCell, TableHead, TableRow, TextField } from '@mui/material';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ConfirmDialog, DressOrderStatusChip, InfoRow, PageHeader, SectionCard } from '../../components/common';
import { advanceDressOrder, cancelDressOrder } from '../../store/actions';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { assignDressAgent } from '../../store/slices/dresses';
import { notify } from '../../store/slices/ui';
import { dateTimeLabel, inr, phoneLabel } from '../../utils/format';
import { dressCommissionOf, dressOrderTotal, dressVendorTotal, lineTotal } from '../../utils/orders';
import NotFoundPage from '../NotFound/NotFoundPage';

const STEPS = ['Paid', 'Packed by boutique', 'Picked up', 'Delivered'];
const STEP = { placed: 1, packed: 2, shipped: 3, delivered: 4, cancelled: -1 } as const;
const NEXT_LABEL = { placed: 'Mark packed (for the boutique)', packed: 'Mark picked up', shipped: 'Mark delivered' } as const;

export default function DressOrderDetailPage() {
  const { id = '' } = useParams();
  const dispatch = useAppDispatch();
  const o = useAppSelector(s => s.dresses.orders.find(x => x.id === id));
  const boutiques = useAppSelector(s => s.boutiques);
  const agents = useAppSelector(s => s.agents);
  const customer = useAppSelector(s => s.customers.find(c => c.id === o?.customerId));
  const [cancelling, setCancelling] = useState(false);
  if (!o) return <NotFoundPage />;
  const name = (bid: string) => boutiques.find(b => b.id === bid)?.name ?? bid;
  const open = o.status !== 'delivered' && o.status !== 'cancelled';

  return (
    <>
      <PageHeader
        backTo="/dress-orders"
        title={<Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}><span>Dress order {o.id}</span><DressOrderStatusChip status={o.status} /></Stack>}
        subtitle={`Placed ${dateTimeLabel(o.placedOn)} · paid with ${o.paidWith}`}
        actions={
          open && (
            <>
              <Button variant="contained" onClick={() => dispatch(advanceDressOrder(o.id))}>{NEXT_LABEL[o.status as keyof typeof NEXT_LABEL]}</Button>
              <Button variant="outlined" color="error" onClick={() => setCancelling(true)}>Cancel & refund</Button>
            </>
          )
        }
      />
      {o.status === 'cancelled' ? (
        <Alert severity="warning" sx={{ mb: 2.5 }}>Cancelled{o.refunded ? ` · ${inr(o.refunded)} refunded` : ''}</Alert>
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
              <Table size="small">
                <TableHead>
                  <TableRow><TableCell>Dress</TableCell><TableCell>Boutique</TableCell><TableCell>Size</TableCell><TableCell align="right">Qty</TableCell><TableCell align="right">Customer paid</TableCell><TableCell align="right">Boutique gets</TableCell></TableRow>
                </TableHead>
                <TableBody>
                  {o.lines.map(l => (
                    <TableRow key={`${l.dressId}-${l.size}`}>
                      <TableCell><b>{l.name}</b></TableCell>
                      <TableCell><Link to={`/boutiques/${l.boutiqueId}`}>{name(l.boutiqueId)}</Link></TableCell>
                      <TableCell>{l.size}</TableCell>
                      <TableCell align="right">{l.qty}</TableCell>
                      <TableCell align="right">{inr(lineTotal(l))}</TableCell>
                      <TableCell align="right">{inr(l.vendorPrice * l.qty)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </SectionCard>
            <SectionCard title="Money">
              <InfoRow label="Customer paid (free delivery)" value={inr(dressOrderTotal(o))} />
              <InfoRow label="Boutiques get" value={inr(dressVendorTotal(o))} />
              <InfoRow label="Our commission" value={inr(dressCommissionOf(o))} />
              <InfoRow label="Wallet credited" value={o.status === 'delivered' ? 'Yes, on delivery' : 'On delivery'} />
            </SectionCard>
          </Stack>
        </Grid>
        <Grid size={{ xs: 12, md: 5 }}>
          <Stack spacing={2.5}>
            <SectionCard title="Delivery partner" subtitle="Assign before pickup">
              <TextField
                select
                fullWidth
                label="Delivery partner"
                value={o.agentId ?? ''}
                disabled={!open}
                onChange={e => {
                  const agent = agents.find(a => a.id === e.target.value);
                  if (!agent) return;
                  dispatch(assignDressAgent({ id: o.id, agentId: agent.id }));
                  dispatch(notify({ message: `${agent.name} assigned to ${o.id}` }));
                }}
              >
                {agents.filter(a => a.active || a.id === o.agentId).map(a => <MenuItem key={a.id} value={a.id}>{a.name} · {a.area}</MenuItem>)}
              </TextField>
            </SectionCard>
            <SectionCard title="Customer">
              <InfoRow label="Name" value={customer ? <Link to={`/customers/${customer.id}`}>{customer.name}</Link> : o.customerName} />
              <InfoRow label="Mobile" value={customer ? phoneLabel(customer.phone) : '–'} />
              <InfoRow label="Deliver to" value={o.address} />
              {o.deliveredOn && <InfoRow label="Delivered" value={dateTimeLabel(o.deliveredOn)} />}
            </SectionCard>
          </Stack>
        </Grid>
      </Grid>
      <ConfirmDialog
        open={cancelling}
        title={`Cancel ${o.id}?`}
        message={`${inr(dressOrderTotal(o))} is refunded to the customer and the pieces go back into stock.`}
        confirmLabel="Cancel & refund"
        danger
        onClose={() => setCancelling(false)}
        onConfirm={() => dispatch(cancelDressOrder(o.id))}
      />
    </>
  );
}
