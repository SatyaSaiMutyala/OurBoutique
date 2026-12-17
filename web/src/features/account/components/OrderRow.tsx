import { Box } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { Tag } from '../../../components/common';
import { paths } from '../../../constants/routes';
import { findBoutique } from '../../../data/boutiques';
import { useBooking } from '../../../store';
import { brand, colors } from '../../../theme/tokens';
import type { Order } from '../../../types/models';
import { formatINR } from '../../../utils/format';
import { customerStage, orderStatusLabel, orderStatusTone, orderTotal } from '../../../utils/orders';
import { ActionButton } from './ActionButton';

type Props = { order: Order; className?: string };

function StatusPill({ order }: { order: Order }) {
  const tone = orderStatusTone(customerStage(order));
  return (
    <Tag bg={tone.bg} fg={tone.fg} style={{ fontSize: 12 }}>
      {orderStatusLabel(order)}
    </Tag>
  );
}

/** Per-stage action: Track · Pay (after measurements) · View · Reorder / Book again. */
function OrderAction({ order }: { order: Order }) {
  const navigate = useNavigate();
  const { selectBoutique } = useBooking();
  const full = { width: '100%' } as const;
  const bookAgain = () => {
    selectBoutique(order.boutiqueId);
    navigate(paths.boutiqueServices(order.boutiqueId));
  };
  switch (customerStage(order)) {
    case 'outForDelivery':
    case 'stitching':
      return (
        <ActionButton to={paths.track(order.id)} style={full} aria-label={`Track order ${order.id}`}>
          Track
        </ActionButton>
      );
    case 'paymentDue':
      return (
        <ActionButton primary to={paths.pay(order.id)} style={full} aria-label={`Pay ${formatINR(orderTotal(order))} for order ${order.id}`}>
          Pay {formatINR(orderTotal(order))}
        </ActionButton>
      );
    case 'requested':
    case 'visitScheduled':
      return (
        <ActionButton to={paths.track(order.id)} style={full} aria-label={`View order ${order.id}`}>
          View
        </ActionButton>
      );
    case 'delivered':
      if (!order.rating) {
        return (
          <ActionButton primary to={paths.delivered(order.id)} style={full} aria-label={`Rate order ${order.id}`}>
            Rate
          </ActionButton>
        );
      }
      return (
        <ActionButton
          style={full}
          aria-label={`Reorder ${order.item}`}
          onClick={bookAgain}
        >
          Reorder
        </ActionButton>
      );
    case 'cancelled':
      return (
        <ActionButton style={full} aria-label={`Book ${order.item} again`} onClick={bookAgain}>
          Book again
        </ActionButton>
      );
  }
}

/** "[thumb] Blouse × 2 · Sri Vani Boutique / #MB1024 [status] [Track]" — wraps on phones. */
export function OrderRow({ order, className }: Props) {
  const boutique = findBoutique(order.boutiqueId);
  const title = boutique ? `${order.item} · ${boutique.name}` : order.item;
  return (
    <Box
      component="li"
      className={className}
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 2,
        alignItems: 'center',
        px: { xs: 2, sm: 2.75 },
        py: 2.25,
        borderBottom: `1px solid ${brand.divider}`,
      }}
    >
      <Box
        component="img"
        src={order.image}
        alt=""
        sx={{ width: { xs: 60, sm: 70 }, height: { xs: 60, sm: 70 }, borderRadius: '14px', objectFit: 'cover', flexShrink: 0 }}
      />
      <Box sx={{ flex: { xs: '1 1 0', sm: '1 1 220px' }, minWidth: 0 }}>
        <Link to={paths.track(order.id)} aria-label={`${title}, order #${order.id}`} style={{ textDecoration: 'none' }}>
          <b style={{ fontSize: 16.5, overflowWrap: 'anywhere', color: brand.heading }}>{title}</b>
        </Link>
        <div style={{ fontSize: 13, color: colors.textMuted }}>#{order.id}</div>
        <Box sx={{ display: { xs: 'block', sm: 'none' }, mt: 0.75 }}>
          <StatusPill order={order} />
        </Box>
      </Box>
      <Box sx={{ display: { xs: 'none', sm: 'inline-flex' } }}>
        <StatusPill order={order} />
      </Box>
      <Box sx={{ flex: { xs: '1 1 100%', sm: '0 0 auto' } }}>
        <OrderAction order={order} />
      </Box>
    </Box>
  );
}
