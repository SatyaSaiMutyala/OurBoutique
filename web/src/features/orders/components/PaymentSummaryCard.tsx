import { Box } from '@mui/material';
import { Button, Icon } from '../../../components/common';
import { brand, colors } from '../../../theme/tokens';
import type { Boutique, Order } from '../../../types/models';
import { formatINR } from '../../../utils/format';
import { orderSplit, orderTotal, type PaymentDue } from '../../../utils/orders';
import { BillBreakdown, OrderItemRow } from './BillBreakdown';

type Props = {
  order: Order;
  boutique: Boutique | undefined;
  processing: boolean;
  onPay: () => void;
  due: PaymentDue;
};

/** Checkout side summary (design 06): boutique · item · bill · Total · "Pay now" · CTA. */
export function PaymentSummaryCard({ order, boutique, processing, onPay, due }: Props) {
  const total = formatINR(due.amount);
  const split = orderSplit(order);
  return (
    <Box
      className="fu d2"
      sx={{
        background: colors.white,
        border: `1px solid ${brand.cardBorder}`,
        borderRadius: '18px',
        overflow: 'hidden',
        boxShadow: brand.cardShadow,
      }}
    >
      {boutique && (
        <div style={{ display: 'flex', gap: 14, alignItems: 'center', padding: 18, background: brand.chipTile }}>
          <img src={boutique.image} alt="" style={{ width: 56, height: 56, borderRadius: 14, objectFit: 'cover', flexShrink: 0 }} />
          <div style={{ minWidth: 0 }}>
            <b style={{ fontSize: 16 }}>{boutique.name}</b>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap', fontSize: 13, color: colors.textMuted }}>
              <Icon name="star" size={13} color={brand.star} fill={brand.star} strokeWidth={1} />
              {boutique.rating} · {boutique.distanceKm} km · {boutique.area}
            </div>
          </div>
        </div>
      )}
      <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14.5 }}>
        <OrderItemRow order={order} withDesign amount={order.bill[0]?.amount} />
        <BillBreakdown order={order} />
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            padding: '10px 12px',
            borderRadius: 10,
            background: brand.lavenderCard,
            color: brand.heading,
            fontWeight: 700,
          }}
        >
          <span>Pay now · {due.label.toLowerCase()}</span>
          <span>{total}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, color: colors.textMuted }}>
          <span>{due.kind === 'advance' ? 'At delivery (online or cash)' : `Advance paid${order.paidOn ? ` · ${order.paidOn}` : ''}`}</span>
          <span>{formatINR(due.kind === 'advance' ? split.balance : split.advance)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, color: colors.textMuted }}>
          <span>Order total</span>
          <span>{formatINR(orderTotal(order))}</span>
        </div>
        {order.measuredOn && (
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', fontSize: 13.5, color: colors.textBody }}>
            <Icon name="ruler" size={18} color={colors.primary} />
            Measured: <b style={{ color: colors.text }}>{order.measuredOn}</b>
          </div>
        )}
        <div style={{ marginTop: 6 }}>
          <Button fullWidth shine endIcon="chevronRight" onClick={onPay} disabled={processing}>
            {processing ? 'Processing…' : `Pay ${total}`}
          </Button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 12, color: colors.textMuted }}>
          <Icon name="shieldCheck" size={14} color={colors.success} />
          Secure checkout · free alterations within 7 days
        </div>
      </div>
    </Box>
  );
}
