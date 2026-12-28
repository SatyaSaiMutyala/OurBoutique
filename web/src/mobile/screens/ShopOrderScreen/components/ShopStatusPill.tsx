import { SHOP_ORDER_STEPS, type ShopOrderStatus } from '../../../../data/shop';
import { app } from '../../../theme';

const TONE: Record<ShopOrderStatus | 'cancelled', { bg: string; fg: string }> = {
  placed: { bg: app.brand.tagBg, fg: app.brand.tagText },
  packed: { bg: app.colors.warningTint, fg: app.colors.warning },
  shipped: { bg: app.colors.infoTint, fg: app.colors.infoText },
  delivered: { bg: app.colors.successTint, fg: app.colors.success },
  cancelled: { bg: app.colors.dangerTint, fg: app.brand.textMuted },
};

const shopStatusLabel = (s: ShopOrderStatus | 'cancelled') => (s === 'placed' ? 'Placed' : s === 'cancelled' ? 'Cancelled' : (SHOP_ORDER_STEPS.find(x => x.status === s)?.label ?? s));

/** Small status pill of a shop order ("Placed", "Shipped"…). */
export function ShopStatusPill({ status }: { status: ShopOrderStatus | 'cancelled' }) {
  const t = TONE[status];
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        height: 24,
        padding: '0 10px',
        borderRadius: 999,
        background: t.bg,
        color: t.fg,
        fontFamily: app.fonts.sans,
        fontSize: 12,
        fontWeight: 700,
        whiteSpace: 'nowrap',
      }}
    >
      <span aria-hidden style={{ width: 6, height: 6, borderRadius: 3, background: t.fg }} />
      {shopStatusLabel(status)}
    </span>
  );
}
