import type { CSSProperties } from 'react';
import { brand, colors } from '../../../theme/tokens';
import type { Order } from '../../../types/models';
import { formatINR } from '../../../utils/format';
import { orderTotal } from '../../../utils/orders';

const row: CSSProperties = { display: 'flex', justifyContent: 'space-between', gap: 12 };

/** Order thumbnail · item · people (· design) · optional amount — the summary cards' first row. */
export function OrderItemRow({ order, withDesign, amount }: { order: Order; withDesign?: boolean; amount?: number }) {
  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
      <img src={order.image} alt="" style={{ width: 56, height: 56, borderRadius: 12, objectFit: 'cover', flexShrink: 0 }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <b>{order.item}</b>
        <div style={{ fontSize: 12.5, color: colors.textMuted }}>
          {order.people}
          {withDesign && ` · ${order.design}`}
        </div>
      </div>
      {amount !== undefined && <b>{formatINR(amount)}</b>}
    </div>
  );
}

/**
 * Bill lines after the item line (home visit, fastrack), coupon discount and the dashed Total row.
 * `includeItemLine` also lists the first (item) line — used when the item row shows no amount.
 */
export function BillBreakdown({ order, includeItemLine }: { order: Order; includeItemLine?: boolean }) {
  const lines = includeItemLine ? order.bill : order.bill.slice(1);
  return (
    <>
      <div style={{ height: 1, background: brand.cardBorder }} />
      {lines.map(line => (
        <div key={line.label} style={row}>
          <span style={{ color: colors.textBody }}>{line.label}</span>
          <b>{line.amount === 0 ? 'Free' : formatINR(line.amount)}</b>
        </div>
      ))}
      {order.discount && (
        <div style={row}>
          <span style={{ color: colors.textBody }}>Coupon {order.discount.code}</span>
          <b style={{ color: colors.success }}>−{formatINR(order.discount.amount)}</b>
        </div>
      )}
      {!!order.rewards && (
        <div style={row}>
          <span style={{ color: colors.textBody }}>Rewards</span>
          <b style={{ color: colors.success }}>−{formatINR(order.rewards)}</b>
        </div>
      )}
      <div style={{ ...row, fontSize: 18, paddingTop: 8, borderTop: `1px dashed ${brand.cardBorder}` }}>
        <b>Total</b>
        <b>{formatINR(orderTotal(order))}</b>
      </div>
    </>
  );
}
