import { useNavigate } from 'react-router-dom';
import { useSnackbar } from '../../../components/feedback';
import { paths } from '../../../constants/routes';
import { PLATFORM_SETTINGS } from '../../../contract';
import { useOrders } from '../../../store';
import { brand, colors } from '../../../theme/tokens';
import type { Order } from '../../../types/models';
import { formatINR } from '../../../utils/format';
import { orderSplit } from '../../../utils/orders';

const button = (primary: boolean) =>
  ({
    flex: '1 1 180px',
    minHeight: 44,
    padding: '0 16px',
    borderRadius: 12,
    border: primary ? 'none' : `1.5px solid ${brand.plum}`,
    background: primary ? brand.plum : colors.white,
    color: primary ? colors.white : brand.plum,
    fontWeight: 700,
    fontSize: 14.5,
    cursor: 'pointer',
    font: 'inherit',
  }) as const;

/**
 * The balance at delivery (out for delivery): pay it online, or give cash to the delivery
 * partner (only when the admin allows cash). Delivery can be confirmed once it is settled.
 * Used on the desktop "Confirm delivery" page and the phone Delivered screen.
 */
export function BalanceDueCard({ order, compact = false }: { order: Order; compact?: boolean }) {
  const navigate = useNavigate();
  const { payBalance } = useOrders();
  const { showError, showInfo } = useSnackbar();
  const { advance, balance } = orderSplit(order);
  if (order.status !== 'outForDelivery' && !order.balance) return null;

  const chooseCash = () => {
    if (!payBalance(order.id, 'Cash', 'cash')) {
      showError('Cash isn’t available for this order. Please pay online.');
      return;
    }
    showInfo(`Cash chosen · give ${formatINR(balance)} to the delivery partner, then confirm below`);
  };

  const settled = order.balance;
  return (
    <section
      aria-label="Balance at delivery"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        padding: compact ? 14 : 18,
        borderRadius: 16,
        border: `1px solid ${settled ? '#CDEBD8' : brand.cardBorder}`,
        background: settled ? '#F1FAF4' : brand.lavenderCard,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'baseline', flexWrap: 'wrap' }}>
        <b style={{ fontSize: compact ? 15 : 17, color: brand.heading }}>
          {settled ? (settled.method === 'cash' ? 'Pay the balance in cash' : 'Balance paid') : 'Balance due'}
        </b>
        <b style={{ fontSize: compact ? 18 : 22, color: settled ? '#22894D' : brand.plum }}>{formatINR(balance)}</b>
      </div>
      <span style={{ fontSize: 13, color: colors.textMuted }}>
        Advance {formatINR(advance)} paid{order.paidOn ? ` · ${order.paidOn}` : ''}
        {settled?.paidOn ? ` · balance paid ${settled.paidOn}${settled.paidWith ? ` with ${settled.paidWith}` : ''}` : ''}
      </span>
      {settled?.method === 'cash' && !settled.paidOn ? (
        <span style={{ fontSize: 13.5, color: colors.textBody }}>Give {formatINR(balance)} to the delivery partner, then confirm delivery.</span>
      ) : null}
      {!settled ? (
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" style={button(true)} onClick={() => navigate(paths.pay(order.id))}>
            Pay {formatINR(balance)} online
          </button>
          {PLATFORM_SETTINGS.cashOnDelivery ? (
            <button type="button" style={button(false)} onClick={chooseCash}>
              Pay cash to delivery partner
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
