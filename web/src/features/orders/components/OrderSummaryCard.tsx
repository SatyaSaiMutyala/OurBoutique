import { Button, Icon } from '../../../components/common';
import { paths } from '../../../constants/routes';
import { brand, colors } from '../../../theme/tokens';
import type { Order } from '../../../types/models';
import { formatINR } from '../../../utils/format';
import { ADVANCE_PCT } from '../../../contract';
import { customerStage, orderSplit, orderTotal } from '../../../utils/orders';
import { BillBreakdown, OrderItemRow } from './BillBreakdown';
import { OrderCard } from './OrderCard';

const pill = {
  display: 'flex',
  justifyContent: 'space-between',
  gap: 12,
  padding: '10px 12px',
  borderRadius: 10,
  fontWeight: 700,
} as const;

function PaymentStatus({ order }: { order: Order }) {
  const total = formatINR(orderTotal(order));
  const split = orderSplit(order);
  const stage = customerStage(order);
  if (stage === 'cancelled') {
    return (
      <div style={{ ...pill, background: colors.tintDisabled, color: colors.textMuted }}>
        <span>Cancelled</span>
        <span>Nothing charged</span>
      </div>
    );
  }
  if (stage === 'requested' || stage === 'visitScheduled') {
    return (
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13.5, color: colors.textBody }}>
        <Icon name="info" size={16} color={colors.textMuted} />
        Estimate · confirmed at home visit
      </div>
    );
  }
  if (stage === 'paymentDue') {
    return (
      <>
        <div style={{ ...pill, background: brand.lavenderCard, color: brand.heading }}>
          <span>{ADVANCE_PCT}% advance due now</span>
          <span>{formatINR(split.advance)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: colors.textMuted }}>
          <span>At delivery (online or cash)</span>
          <span>{formatINR(split.balance)}</span>
        </div>
        <Button variant="purple" size="sm" to={paths.pay(order.id)} startIcon="lock" fullWidth>
          Pay {formatINR(split.advance)} now
        </Button>
      </>
    );
  }
  if (!order.balance?.paidOn && order.paidOn) {
    return (
      <>
        <div style={{ ...pill, background: colors.successTint, color: colors.success }}>
          <span>Advance paid{order.paidWith ? ` · ${order.paidWith}` : ''}</span>
          <span>{formatINR(split.advance)}</span>
        </div>
        <div style={{ ...pill, background: brand.lavenderCard, color: brand.heading }}>
          <span>{order.balance?.method === 'cash' ? 'Balance · cash to delivery partner' : 'Balance at delivery'}</span>
          <span>{formatINR(split.balance)}</span>
        </div>
      </>
    );
  }
  return (
    <div style={{ ...pill, background: colors.successTint, color: colors.success }}>
      <span>Fully paid{order.balance?.method === 'cash' ? ' · balance in cash' : ''}</span>
      <span>{total}</span>
    </div>
  );
}

/** Side card "Order #MB1024": item, bill lines, total and payment status (paid / due / estimate). */
export function OrderSummaryCard({ order, className = 'fu d2' }: { order: Order; className?: string }) {
  return (
    <OrderCard className={className} padding={22}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14.5 }}>
        <b style={{ fontSize: 17 }}>Order #{order.id}</b>
        <OrderItemRow order={order} withDesign />
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 13.5, color: colors.textBody }}>
          <Icon name="mapPin" size={17} color={brand.magenta} />
          <span style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
            <b style={{ color: colors.text }}>
              Home visit · {order.visit.date}, {order.visit.time}
            </b>
            <br />
            {order.visit.address}
          </span>
        </div>
        <BillBreakdown order={order} includeItemLine />
        <PaymentStatus order={order} />
      </div>
    </OrderCard>
  );
}
