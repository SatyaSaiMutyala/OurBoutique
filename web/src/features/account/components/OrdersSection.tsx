import { useId, useMemo, useState, type ReactNode } from 'react';
import { Box } from '@mui/material';
import { Link, useSearchParams } from 'react-router-dom';
import { PillButton } from '../../../components/brand';
import { Icon } from '../../../components/common';
import { paths } from '../../../constants/routes';
import { ORDER_FILTERS, OVERVIEW_ORDER_COUNT, type OrderFilter } from '../../../data/account';
import type { ShopOrder } from '../../../data/shop';
import { ShopOrderRow } from '../../cart';
import { useShopOrders } from '../../../store';
import { brand, colors } from '../../../theme/tokens';
import type { Order } from '../../../types/models';
import { isOrderActive } from '../../../utils/orders';
import { OrderRow } from './OrderRow';
import { Panel } from './Panel';
import { cardTitle, magentaLink } from './panelStyles';

const DELAYS = ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 'd9'];
const rowClass = (i: number) => `fu ${DELAYS[Math.min(i, DELAYS.length - 1)]}`;

type OrdersKind = 'tailoring' | 'shop';

/** Tailoring / Shop tab from `?tab=shop` (same URL contract as the phone's My Orders). */
function useOrdersKind() {
  const [params, setParams] = useSearchParams();
  const kind: OrdersKind = params.get('tab') === 'shop' ? 'shop' : 'tailoring';
  const setKind = (k: OrdersKind) => setParams(k === 'shop' ? { tab: 'shop' } : {}, { replace: true });
  return [kind, setKind] as const;
}

const newBooking = (
  <Link to={paths.tailoring} style={magentaLink}>
    + New booking
  </Link>
);

const shopMore = (
  <Link to={paths.shop} style={magentaLink}>
    + Shop Now
  </Link>
);

/** Plum-underlined "Tailoring | Shop" tabs under the panel header. */
function KindTabs({ kind, onChange, counts, idBase }: { kind: OrdersKind; onChange: (k: OrdersKind) => void; counts: Record<OrdersKind, number>; idBase: string }) {
  const tabs: { key: OrdersKind; label: string }[] = [
    { key: 'tailoring', label: 'Tailoring' },
    { key: 'shop', label: 'Shop' },
  ];
  return (
    <Box role="tablist" aria-label="Order type" sx={{ display: 'flex', gap: 3, px: { xs: 2, sm: 2.75 }, borderBottom: `1px solid ${brand.cardBorder}` }}>
      {tabs.map(t => {
        const selected = t.key === kind;
        return (
          <button
            key={t.key}
            type="button"
            role="tab"
            id={`${idBase}-tab-${t.key}`}
            aria-selected={selected}
            aria-controls={`${idBase}-panel`}
            onClick={() => onChange(t.key)}
            style={{
              padding: '14px 2px 12px',
              border: 'none',
              borderBottom: `3px solid ${selected ? brand.plum : 'transparent'}`,
              background: 'transparent',
              color: selected ? brand.plum : colors.textMuted,
              fontSize: 15.5,
              fontWeight: selected ? 700 : 500,
              cursor: 'pointer',
            }}
          >
            {t.label} ({counts[t.key]})
          </button>
        );
      })}
    </Box>
  );
}

function OrderList({ orders }: { orders: Order[] }) {
  return (
    <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
      {orders.map((o, i) => (
        <OrderRow key={o.id} order={o} className={rowClass(i)} />
      ))}
    </ul>
  );
}

function ShopOrderList({ orders }: { orders: ShopOrder[] }) {
  return (
    <ul aria-label="Shop orders" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
      {orders.map((o, i) => (
        <ShopOrderRow key={o.id} order={o} className={rowClass(i)} />
      ))}
    </ul>
  );
}

/** Pink circle icon · serif line · text · pill CTA. */
function EmptyOrders({ title, text, cta, to }: { title: string; text: string; cta: string; to: string }) {
  return (
    <Box className="fade" sx={{ textAlign: 'center', px: 2.75, py: 6 }}>
      <span
        aria-hidden
        className="pop"
        style={{
          width: 80,
          height: 80,
          margin: '0 auto 14px',
          borderRadius: '50%',
          background: brand.pinkCard,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name="bag" size={36} color={brand.plum} strokeWidth={1.7} />
      </span>
      <h3 style={cardTitle(20)}>{title}</h3>
      <p style={{ margin: '6px auto 18px', maxWidth: 380, fontSize: 14.5, color: colors.textMuted }}>{text}</p>
      <PillButton to={to}>{cta}</PillButton>
    </Box>
  );
}

const noShopOrders = (
  <EmptyOrders title="No shop orders yet" text="Ready-made outfits from our partner boutiques, with free delivery." cta="Shop Now" to={paths.shop} />
);

type OrdersPanelProps = {
  className: string;
  /** Tailoring tab body. */
  tailoring: ReactNode;
  tailoringCount: number;
  shopOrders: ShopOrder[];
};

/** "My orders" panel with Tailoring / Shop tabs (`?tab=shop` opens Shop). */
function OrdersPanel({ className, tailoring, tailoringCount, shopOrders }: OrdersPanelProps) {
  const [kind, setKind] = useOrdersKind();
  const idBase = useId();
  const shopBody = shopOrders.length ? <ShopOrderList orders={shopOrders} /> : noShopOrders;
  return (
    <Panel title="My orders" action={kind === 'shop' ? shopMore : newBooking} className={className}>
      <KindTabs kind={kind} onChange={setKind} counts={{ tailoring: tailoringCount, shop: shopOrders.length }} idBase={idBase} />
      <div role="tabpanel" id={`${idBase}-panel`} aria-labelledby={`${idBase}-tab-${kind}`}>
        {kind === 'shop' ? shopBody : tailoring}
      </div>
    </Panel>
  );
}

/** Overview card: Tailoring (first four orders) / Shop tabs. */
export function OrdersOverview({ orders }: { orders: Order[] }) {
  const { orders: shopOrders } = useShopOrders();
  return (
    <OrdersPanel
      className="fu d1"
      tailoringCount={orders.length}
      shopOrders={shopOrders}
      tailoring={
        <>
          <OrderList orders={orders.slice(0, OVERVIEW_ORDER_COUNT)} />
          {orders.length > OVERVIEW_ORDER_COUNT && (
            <Box sx={{ px: { xs: 2, sm: 2.75 }, py: 1.75 }}>
              <Link to={paths.account('orders')} style={{ ...magentaLink, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                View all {orders.length} orders
                <Icon name="chevronRight" size={16} color={brand.magenta} />
              </Link>
            </Box>
          )}
        </>
      }
    />
  );
}

const matches = (filter: OrderFilter) => (o: Order) => (filter === 'all' ? true : filter === 'active' ? isOrderActive(o) : !isOrderActive(o));

/** Tailoring tab of /account/orders: All / Active / Delivered filter pills + rows. */
function TailoringOrders({ orders }: { orders: Order[] }) {
  const [filter, setFilter] = useState<OrderFilter>('all');
  const visible = useMemo(() => orders.filter(matches(filter)), [orders, filter]);
  return (
    <>
      <Box role="group" aria-label="Filter orders" className="no-scrollbar" sx={{ display: 'flex', gap: 1, overflowX: 'auto', px: { xs: 2, sm: 2.75 }, py: 1.75, borderBottom: `1px solid ${brand.divider}` }}>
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
                padding: '8px 18px',
                borderRadius: 999,
                border: `1px solid ${selected ? brand.navPill : brand.cardBorder}`,
                background: selected ? brand.navPill : colors.white,
                color: selected ? brand.navActive : colors.text,
                fontSize: 14,
                fontWeight: selected ? 700 : 500,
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
        <EmptyOrders
          title={`No ${filter === 'active' ? 'active' : 'delivered'} orders yet`}
          text="Book a verified tailor — booking is free, you pay 40% after measurements and the rest at delivery."
          cta="Book a tailor"
          to={paths.tailoring}
        />
      )}
    </>
  );
}

/** /account/orders — Tailoring (with All / Active / Delivered) and Shop tabs. */
export function OrdersSection({ orders }: { orders: Order[] }) {
  const { orders: shopOrders } = useShopOrders();
  return <OrdersPanel className="fu d1" tailoringCount={orders.length} shopOrders={shopOrders} tailoring={<TailoringOrders orders={orders} />} />;
}
