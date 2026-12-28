import { Box, Button, Stack, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { useRefundPaymentMutation, useRetryRefundMutation } from '../../api';
import { refundable, type PaymentStatus, type PaymentView, type RefundStatus } from '../../contract';
import { colors } from '../../theme';
import { dateTimeLabel, inr } from '../../utils/format';
import { ConfirmDialog } from '../common/Dialogs';
import { StatusChip, type Tone } from '../common/StatusChip';
import { GATEWAY_LABEL, PART_LABEL, useCanRefund } from './paymentLabels';

const STATUS: Record<PaymentStatus, [string, Tone]> = { paid: ['Paid', 'green'], created: ['Checkout opened', 'grey'], failed: ['Failed', 'red'] };
const REFUND: Record<RefundStatus, [string, Tone]> = { processed: ['Refunded', 'violet'], pending: ['Refund on its way', 'amber'], failed: ['Refund failed', 'red'] };

export const PaymentStatusChip = ({ p }: { p: Pick<PaymentView, 'status' | 'refunded' | 'amount'> }) =>
  p.status === 'paid' && p.refunded > 0 ? (
    <StatusChip label={p.refunded >= p.amount ? 'Refunded' : `Part refunded`} tone="violet" />
  ) : (
    <StatusChip label={STATUS[p.status][0]} tone={STATUS[p.status][1]} />
  );

/** "Refund" for one payment: amount (all that's left by default) and a reason. */
export function RefundButton({ payment, size = 'small' }: { payment: PaymentView; size?: 'small' | 'medium' }) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [refund, state] = useRefundPaymentMutation();
  const canRefund = useCanRefund();
  const left = refundable(payment);
  if (!canRefund || left <= 0) return null;
  const n = Number(amount);
  const valid = Number.isInteger(n) && n >= 1 && n <= left && reason.trim().length >= 3;
  const offline = payment.gateway === 'cash' || payment.gateway === 'manual';
  return (
    <>
      <Button size={size} variant="outlined" color="error" onClick={() => { setAmount(String(left)); setReason(''); setOpen(true); }}>
        Refund
      </Button>
      <ConfirmDialog
        open={open}
        title={payment.dressOrderId ? `Refund dress order ${payment.dressOrderId}?` : payment.orderId ? `Refund ${PART_LABEL[payment.part].toLowerCase()} of ${payment.orderId}?` : `Refund ${payment.boutique?.name ?? 'the boutique'}’s security deposit?`}
        message={
          offline
            ? `This was paid ${payment.gateway === 'cash' ? 'in cash' : 'outside the app'}, so the refund is only recorded — give the money back yourself.`
            : `Goes back to the ${payment.orderId || payment.dressOrderId ? 'customer' : 'boutique'}’s ${payment.method ?? 'payment method'} through ${GATEWAY_LABEL[payment.gateway]}. Up to ${inr(left)} can be refunded.`
        }
        confirmLabel={state.isLoading ? 'Refunding…' : 'Refund'}
        danger
        confirmDisabled={!valid || state.isLoading}
        onClose={() => setOpen(false)}
        onConfirm={() => void refund({ id: payment.id, amount: n, reason: reason.trim() }).unwrap().then(() => setOpen(false), () => {})}
      >
        <TextField
          label="Amount (₹)"
          value={amount}
          onChange={e => setAmount(e.target.value.replace(/[^\d]/g, ''))}
          slotProps={{ htmlInput: { inputMode: 'numeric' } }}
          error={!!amount && (n < 1 || n > left)}
          helperText={n > left ? `At most ${inr(left)}` : ' '}
        />
        <TextField label="Reason (for our records)" value={reason} onChange={e => setReason(e.target.value)} autoFocus />
      </ConfirmDialog>
    </>
  );
}

function RetryButton({ refundId }: { refundId: string }) {
  const [retry, state] = useRetryRefundMutation();
  if (!useCanRefund()) return null;
  return (
    <Button size="small" disabled={state.isLoading} onClick={() => void retry({ id: refundId }).unwrap().catch(() => {})}>
      {state.isLoading ? 'Trying…' : 'Try again'}
    </Button>
  );
}

/** Every try at paying this order, with its refunds — the order page's Payment card. */
export function OrderPayments({ payments }: { payments: PaymentView[] }) {
  if (!payments.length) return <Typography variant="body2" color="text.secondary">No payments yet.</Typography>;
  return (
    <Stack spacing={1.5} divider={<Box sx={{ borderTop: `1px solid ${colors.border}` }} />}>
      {payments.map(p => (
        <Stack key={p.id} spacing={0.75}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>
              {PART_LABEL[p.part]} · {inr(p.amount)}
            </Typography>
            <PaymentStatusChip p={p} />
          </Stack>
          <Typography variant="caption" color="text.secondary">
            {[p.method, GATEWAY_LABEL[p.gateway], dateTimeLabel(p.paidAt ?? p.createdAt), p.gatewayPaymentId].filter(Boolean).join(' · ')}
            {p.failureReason ? ` · ${p.failureReason}` : ''}
          </Typography>
          {p.refunds.map(r => (
            <Stack key={r.id} direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 0.5 }}>
              <StatusChip label={REFUND[r.status][0]} tone={REFUND[r.status][1]} />
              <Typography variant="caption">
                {inr(r.amount)} · {r.reason} · {dateTimeLabel(r.processedAt ?? r.createdAt)}
                {r.failureReason ? ` · ${r.failureReason}` : ''}
              </Typography>
              {r.status === 'failed' && <RetryButton refundId={r.id} />}
            </Stack>
          ))}
          <Box>
            <RefundButton payment={p} />
          </Box>
        </Stack>
      ))}
    </Stack>
  );
}
