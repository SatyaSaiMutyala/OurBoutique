import type { ShopOrderStatus } from '../../../data/shop';
import { brand, colors } from '../../../theme/tokens';
import { shopStatusLabel } from '../shopUi';

const TONE: Record<ShopOrderStatus | 'cancelled', { bg: string; fg: string }> = {
  placed: { bg: brand.tagBg, fg: brand.tagText },
  packed: { bg: colors.amberTint, fg: colors.amberText },
  shipped: { bg: colors.violetTint, fg: colors.violet },
  delivered: { bg: colors.successTint, fg: colors.success },
  cancelled: { bg: colors.tintDisabled, fg: colors.textMuted },
};

/** Status pill of a shop order ("Placed", "Shipped"…). */
export function ShopStatusPill({ status }: { status: ShopOrderStatus | 'cancelled' }) {
  const t = TONE[status];
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        height: 26,
        padding: '0 12px',
        borderRadius: 999,
        background: t.bg,
        color: t.fg,
        fontSize: 12.5,
        fontWeight: 700,
        whiteSpace: 'nowrap',
      }}
    >
      <span aria-hidden style={{ width: 6, height: 6, borderRadius: 3, background: t.fg }} />
      {shopStatusLabel(status)}
    </span>
  );
}
