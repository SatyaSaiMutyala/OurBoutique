import { useMemo, useState } from 'react';
import { Box } from '@mui/material';
import { Link } from 'react-router-dom';
import { Button, Icon } from '../../../components/common';
import { paths } from '../../../constants/routes';
import { ORDER_FILTERS, OVERVIEW_ORDER_COUNT, type OrderFilter } from '../../../data/account';
import { colors } from '../../../theme/tokens';
import type { Order } from '../../../types/models';
import { isOrderActive } from '../../../utils/orders';
import { OrderRow } from './OrderRow';
import { Panel } from './Panel';

const DELAYS = ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 'd9'];
const rowClass = (i: number) => `fu ${DELAYS[Math.min(i, DELAYS.length - 1)]}`;

const newBooking = (
  <Link to={paths.boutiques} style={{ fontWeight: 700, fontSize: 14 }}>
    + New booking
  </Link>
);

function OrderList({ orders }: { orders: Order[] }) {
  return (
    <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
      {orders.map((o, i) => (
        <OrderRow key={o.id} order={o} className={rowClass(i)} />
      ))}
    </ul>
  );
}

/** Overview card: first four orders, as in the design. */
export function OrdersOverview({ orders }: { orders: Order[] }) {
  return (
    <Panel title="My orders" action={newBooking} className="fu d1">
      <OrderList orders={orders.slice(0, OVERVIEW_ORDER_COUNT)} />
      {orders.length > OVERVIEW_ORDER_COUNT && (
        <Box sx={{ px: { xs: 2, sm: 2.75 }, py: 1.75 }}>
          <Link
            to={paths.account('orders')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 700, fontSize: 14 }}
          >
            View all {orders.length} orders
            <Icon name="chevronRight" size={16} />
          </Link>
        </Box>
      )}
    </Panel>
  );
}

const matches = (filter: OrderFilter) => (o: Order) =>
  filter === 'all' ? true : filter === 'active' ? isOrderActive(o) : !isOrderActive(o);

/** /account/orders — every order with All / Active / Delivered tabs. */
export function OrdersSection({ orders }: { orders: Order[] }) {
  const [filter, setFilter] = useState<OrderFilter>('all');
  const visible = useMemo(() => orders.filter(matches(filter)), [orders, filter]);

  return (
    <Panel title="My orders" action={newBooking} className="fu d1">
      <Box
        role="group"
        aria-label="Filter orders"
        className="no-scrollbar"
        sx={{ display: 'flex', gap: 1, overflowX: 'auto', px: { xs: 2, sm: 2.75 }, py: 1.75, borderBottom: `1px solid ${colors.border}` }}
      >
        {ORDER_FILTERS.map(f => {
          const selected = f.id === filter;
          const count = orders.filter(matches(f.id)).length;
          return (
            <button
              key={f.id}
              type="button"
              
              aria-pressed={selected}
              onClick={() => setFilter(f.id)}
              className="press"
              style={{
                flexShrink: 0,
                padding: '8px 16px',
                borderRadius: 22,
                border: `1px solid ${selected ? colors.primary : colors.border}`,
                background: selected ? colors.primary : colors.white,
                color: selected ? colors.white : colors.text,
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {f.label} ({count})
            </button>
          );
        })}
      </Box>
      {visible.length > 0 ? (
        <OrderList orders={visible} />
      ) : (
        <Box className="fade" sx={{ textAlign: 'center', px: 2.75, py: 6 }}>
          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1.5 }}>
            <Icon name="hanger" size={40} color={colors.borderAccent} strokeWidth={1.6} />
          </Box>
          <b style={{ fontSize: 17 }}>No {filter === 'active' ? 'active' : 'delivered'} orders yet</b>
          <p style={{ margin: '6px 0 18px', fontSize: 14, color: colors.textMuted }}>
            Book a verified tailor — booking is free, you pay after measurements.
          </p>
          <Button size="sm" to={paths.boutiques} style={{ display: 'inline-flex' }}>
            Book a tailor
          </Button>
        </Box>
      )}
    </Panel>
  );
}
