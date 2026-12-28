import type { CSSProperties } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Icon } from '../../../components/common';
import { paths } from '../../../constants/routes';
import { useState } from 'react';
import { findProduct, SHOP_DELIVERY_NOTE, SHOP_ORDER_STEPS, type ShopOrder } from '../../../data/shop';
import { useShopOrders } from '../../../store';
import { AppHeader, AppScreen } from '../../components';
import { PillButton, rs, SectionTitle } from '../../components/brand';
import { app } from '../../theme';
import { PriceDetails, SavingsBanner } from '../CartScreen/components/PriceDetails';
import { ConfirmSheet } from '../TrackOrderScreen/components/ConfirmSheet';

const card: CSSProperties = {
  background: app.brand.lavenderCard,
  border: `1px solid ${app.brand.cardBorder}`,
  borderRadius: 16,
  boxShadow: app.brand.cardShadow,
};

/** Pink confirmation hero with a popping check. */
function Hero({ order }: { order: ShopOrder }) {
  const cancelled = order.status === 'cancelled';
  return (
    <section
      aria-label={order.status === 'delivered' ? 'Order delivered' : cancelled ? 'Order cancelled' : 'Order confirmation'}
      className="fu"
      style={{
        borderRadius: 18,
        background: app.brand.heroPink,
        border: `1px solid ${app.brand.cardBorder}`,
        padding: '22px 16px 18px',
        textAlign: 'center',
        fontFamily: app.fonts.sans,
      }}
    >
      <span
        aria-hidden
        className="pop"
        style={{
          width: 68,
          height: 68,
          margin: '0 auto',
          borderRadius: '50%',
          background: app.gradients.button,
          boxShadow: app.shadows.button,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name={cancelled ? 'close' : 'check'} size={36} color="#fff" strokeWidth={2.8} />
      </span>
      <h2 style={{ margin: '14px 0 4px', fontFamily: app.fonts.serif, fontWeight: 700, fontSize: 24, color: app.brand.heading }}>
        {order.status === 'delivered' ? 'Order delivered' : cancelled ? 'Order cancelled' : 'Order placed!'}
      </h2>
      <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: app.brand.plum, letterSpacing: 0.3 }}>#{order.id}</p>
      <p style={{ margin: '6px 0 0', fontSize: 14, color: app.brand.textMuted }}>
        {cancelled
          ? order.refunded > 0
            ? `${rs(order.refunded)} refunded to your ${order.paidWith} · it reaches you in 5–7 days`
            : (order.cancelReason ?? 'This order was cancelled')
          : `Paid ${rs(order.total)} with ${order.paidWith}`}
      </p>
      <p
        style={{
          margin: '12px auto 0',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          padding: '6px 12px',
          borderRadius: 999,
          background: '#fff',
          color: app.colors.success,
          fontSize: 13.5,
          fontWeight: 600,
        }}
      >
        <Icon name="truck" size={17} color={app.colors.success} strokeWidth={2} />
        {order.status === 'delivered' ? 'Delivered · easy 7-day returns' : SHOP_DELIVERY_NOTE}
      </p>
    </section>
  );
}

/** Vertical tracking timeline (Order placed → Packed → Shipped → Delivered). */
function Timeline({ order }: { order: ShopOrder }) {
  const at = SHOP_ORDER_STEPS.findIndex(s => s.status === order.status);
  const sub = (i: number) => {
    const on = order.stepOn[SHOP_ORDER_STEPS[i]!.status];
    if (i <= at && on) return on;
    if (i === 0) return order.placedOn;
    if (i <= at) return 'Done';
    if (order.status === 'cancelled') return 'Cancelled';
    if (i === SHOP_ORDER_STEPS.length - 1) return 'Expected in 3–5 days';
    return 'Pending';
  };
  return (
    <ol aria-label="Order tracking" style={{ ...card, listStyle: 'none', margin: 0, padding: '14px 16px' }}>
      {SHOP_ORDER_STEPS.map((step, i) => {
        const done = i <= at;
        const last = i === SHOP_ORDER_STEPS.length - 1;
        return (
          <li key={step.status} aria-current={i === at ? 'step' : undefined} style={{ display: 'flex', gap: 12, fontFamily: app.fonts.sans }}>
            <span aria-hidden style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: '0 0 24px' }}>
              <span
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 12,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: done ? app.brand.plum : '#fff',
                  border: done ? 'none' : `2px solid ${app.brand.stepIdle}`,
                  boxSizing: 'border-box',
                }}
              >
                {done && <Icon name="check" size={14} color="#fff" strokeWidth={3} />}
              </span>
              {!last && <span style={{ flex: 1, width: 2, minHeight: 22, background: i < at ? app.brand.plum : app.brand.stepLine }} />}
            </span>
            <span style={{ paddingBottom: last ? 0 : 14, paddingTop: 2 }}>
              <span style={{ display: 'block', fontSize: 14.5, fontWeight: done ? 700 : 500, color: done ? app.brand.text : app.brand.textMuted }}>
                {step.label}
                <span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' }}>
                  {done ? ', done' : ', pending'}
                </span>
              </span>
              <span style={{ display: 'block', fontSize: 12.5, color: app.brand.textMuted, marginTop: 2 }}>{sub(i)}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function NotFound() {
  return (
    <AppScreen header={<AppHeader title="Order not found" backTo={paths.shop} />} padding={`24px ${app.brand.gutter}px`}>
      <div style={{ textAlign: 'center', fontFamily: app.fonts.sans, padding: '32px 8px' }}>
        <span
          aria-hidden
          style={{ width: 96, height: 96, margin: '0 auto', borderRadius: '50%', background: app.brand.heroPink, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <Icon name="bag" size={44} color={app.brand.plum} strokeWidth={1.6} />
        </span>
        <p style={{ margin: '18px 0 20px', fontSize: 15, color: app.brand.textMuted }}>We couldn’t find this order. It may belong to another account.</p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <PillButton to={`${paths.account('orders')}?tab=shop`} variant="outline" icon={null}>
            My Orders
          </PillButton>
          <PillButton to={paths.shop}>Shop Now</PillButton>
        </div>
      </div>
    </AppScreen>
  );
}

/** Shop order confirmation + tracking (`/shop/orders/:orderId`). Not in the design images. */
export function ShopOrderScreen() {
  const navigate = useNavigate();
  const { orderId } = useParams();
  const { getOrder, cancelOrder } = useShopOrders();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const order = getOrder(orderId);
  if (!order) return <NotFound />;

  const pieces = order.lines.reduce((s, l) => s + l.qty, 0);

  return (
    <AppScreen
      header={
        <AppHeader
          title={`#${order.id}`}
          subtitle={`Placed ${order.placedOn}`}
          onBack={() => navigate(`${paths.account('orders')}?tab=shop`)}
        />
      }
      padding={`8px ${app.brand.gutter}px 28px`}
      gap={22}
    >
      <Hero order={order} />

      <section aria-labelledby="so-track" className="fu d1">
        <SectionTitle id="so-track">Track order</SectionTitle>
        <Timeline order={order} />
      </section>

      <section aria-labelledby="so-items" className="fu d2">
        <SectionTitle id="so-items">{`Items (${pieces})`}</SectionTitle>
        <ul style={{ ...card, listStyle: 'none', margin: 0, padding: '4px 14px' }}>
          {order.lines.map((l, idx) => {
            // What was bought; it links to the dress while it is still in the shop.
            const p = { id: l.productId && findProduct(l.productId) ? l.productId : null, name: l.name, image: l.image, price: l.price };
            return (
              <li key={`${l.productId ?? 'gone'}-${l.size}-${idx}`} style={{ borderTop: idx ? `1px solid ${app.brand.divider}` : 'none' }}>
                <Link
                  to={p.id ? paths.product(p.id) : paths.shop}
                  style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', textDecoration: 'none', color: app.brand.text, fontFamily: app.fonts.sans }}
                >
                  <img
                    src={p.image}
                    alt=""
                    loading="lazy"
                    style={{ width: 54, height: 66, borderRadius: 10, objectFit: 'cover', objectPosition: 'top', background: app.brand.productBg, flex: '0 0 54px' }}
                  />
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: 'block', fontSize: 14.5, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</span>
                    <span style={{ display: 'block', fontSize: 13, color: app.brand.textMuted, marginTop: 2 }}>
                      Size {l.size} · Qty {l.qty}
                    </span>
                  </span>
                  <span style={{ textAlign: 'right' }}>
                    <span style={{ display: 'block', fontSize: 15, fontWeight: 700 }}>{rs(p.price * l.qty)}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="so-address" className="fu d3">
        <SectionTitle id="so-address">Delivery address</SectionTitle>
        <div style={{ ...card, display: 'flex', gap: 12, padding: '12px 14px', fontFamily: app.fonts.sans }}>
          <span
            aria-hidden
            style={{ width: 40, height: 40, flex: '0 0 40px', borderRadius: 12, background: app.brand.chipTile, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <Icon name="mapPin" size={20} color={app.brand.magenta} strokeWidth={1.9} />
          </span>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.45, color: app.brand.text }}>{order.address}</p>
        </div>
      </section>

      <div className="fu d4" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <PriceDetails mrpTotal={order.mrpTotal} total={order.total} count={pieces} title="Payment summary" totalLabel={`Paid · ${order.paidWith}`} />
        <SavingsBanner savings={order.mrpTotal - order.total} past />
      </div>

      {order.canCancel && (
        <PillButton variant="outline" icon={null} onClick={() => setConfirmCancel(true)}>
          Cancel order
        </PillButton>
      )}

      <div className="fu d5" style={{ display: 'flex', gap: 10 }}>
        <PillButton to={`${paths.account('orders')}?tab=shop`} variant="outline" icon={null} style={{ flex: 1 }}>
          My Orders
        </PillButton>
        <PillButton to={paths.shop} style={{ flex: 1.4 }}>
          Continue Shopping
        </PillButton>
      </div>
      <ConfirmSheet
        open={confirmCancel}
        icon="bag"
        title="Cancel this order?"
        message={`The boutique hasn’t packed it yet. Your ${rs(order.total)} is refunded in full.`}
        cancelLabel="Keep order"
        confirmLabel="Yes, cancel"
        onCancel={() => setConfirmCancel(false)}
        onConfirm={() => {
          setConfirmCancel(false);
          void cancelOrder(order.id);
        }}
      />
    </AppScreen>
  );
}
