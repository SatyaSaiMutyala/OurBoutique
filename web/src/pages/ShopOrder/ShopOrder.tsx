import { Fragment } from 'react';
import { Box } from '@mui/material';
import { useParams } from 'react-router-dom';
import { PillButton, rs, SectionTitle } from '../../components/brand';
import { Icon } from '../../components/common';
import { GridContainer, GridItem } from '../../components/layout';
import { paths } from '../../constants/routes';
import { SHOP_DELIVERY_NOTE, SHOP_ORDER_STEPS, type ShopOrder as ShopOrderModel } from '../../data/shop';
import { CancelShopOrderButton, EmptyState, iconTile, lavenderCard, plural, PriceSummary, SavingsBanner, serifHeading, ShopItemsList, ShopStatusPill, whiteCard } from '../../features/cart';
import { useShopOrders } from '../../store';
import { brand, colors, gradients, shadows } from '../../theme/tokens';

const MY_SHOP_ORDERS = `${paths.account('orders')}?tab=shop`;

const srOnly = { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' } as const;

/** Pink "Order placed!" hero with a popping check. */
function Hero({ order }: { order: ShopOrderModel }) {
  const cancelled = order.status === 'cancelled';
  return (
    <section
      aria-label={order.status === 'delivered' ? 'Order delivered' : order.status === 'cancelled' ? 'Order cancelled' : 'Order confirmation'}
      className="fu"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 24,
        flexWrap: 'wrap',
        padding: '28px 32px',
        borderRadius: 24,
        background: brand.heroPink,
        border: `1px solid ${brand.cardBorder}`,
      }}
    >
      <span
        aria-hidden
        className="pop"
        style={{
          width: 84,
          height: 84,
          flex: '0 0 84px',
          borderRadius: '50%',
          background: gradients.primaryButton,
          boxShadow: shadows.button,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name={cancelled ? 'close' : 'check'} size={44} color={colors.white} strokeWidth={2.8} />
      </span>
      <div style={{ flex: '1 1 320px', minWidth: 0 }}>
        <h2 style={serifHeading(30)}>{order.status === 'delivered' ? 'Order delivered' : cancelled ? 'Order cancelled' : 'Order placed!'}</h2>
        <p style={{ margin: '6px 0 0', fontSize: 16, color: colors.textMuted }}>
          {cancelled
            ? order.refunded > 0
              ? `${rs(order.refunded)} refunded to your ${order.paidWith} · it reaches you in 5–7 days`
              : (order.cancelReason ?? 'This order was cancelled')
            : `Paid ${rs(order.total)} with ${order.paidWith}`}
        </p>
        <p
          style={{
            margin: '12px 0 0',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '7px 14px',
            borderRadius: 999,
            background: colors.white,
            color: colors.success,
            fontSize: 14,
            fontWeight: 600,
          }}
        >
          <Icon name="truck" size={18} color={colors.success} strokeWidth={2} />
          {order.status === 'delivered' ? 'Delivered · easy 7-day returns' : cancelled ? 'The pieces went back on sale' : SHOP_DELIVERY_NOTE}
        </p>
      </div>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <CancelShopOrderButton order={order} />
        <PillButton to={MY_SHOP_ORDERS} variant="outline" icon={null}>
          My Orders
        </PillButton>
        <PillButton to={paths.shop}>Continue Shopping</PillButton>
      </div>
    </section>
  );
}

/** Horizontal tracking stepper: Order placed → Packed → Shipped → Delivered. */
function TrackingStepper({ order }: { order: ShopOrderModel }) {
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
    <ol aria-label="Order tracking" style={{ ...lavenderCard, listStyle: 'none', margin: 0, padding: '26px 28px', display: 'flex', alignItems: 'flex-start' }}>
      {SHOP_ORDER_STEPS.map((step, i) => {
        const done = i <= at;
        return (
          <Fragment key={step.status}>
            {i > 0 && <li aria-hidden style={{ flex: 1, height: 3, marginTop: 16, borderRadius: 2, background: i <= at ? brand.plum : brand.divider }} />}
            <li
              aria-current={i === at ? 'step' : undefined}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, flex: '0 0 auto', width: 150, textAlign: 'center' }}
            >
              <span
                aria-hidden
                style={{
                  width: 35,
                  height: 35,
                  borderRadius: '50%',
                  boxSizing: 'border-box',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: done ? brand.plum : colors.white,
                  border: done ? 'none' : `2px solid ${colors.borderStrong}`,
                  color: colors.textMuted,
                  fontWeight: 700,
                  fontSize: 14,
                }}
              >
                {done ? <Icon name="check" size={18} color={colors.white} strokeWidth={3} /> : i + 1}
              </span>
              <span style={{ fontSize: 15, fontWeight: done ? 700 : 500, color: done ? colors.text : colors.textMuted }}>
                {step.label}
                <span style={srOnly}>{done ? ', done' : ', pending'}</span>
              </span>
              <span style={{ fontSize: 13, color: colors.textMuted }}>{sub(i)}</span>
            </li>
          </Fragment>
        );
      })}
    </ol>
  );
}

function NotFound() {
  return (
    <Box component="section" className="wrap" sx={{ pt: 5, pb: 10 }}>
      <Box sx={{ maxWidth: 720, mx: 'auto' }}>
        <EmptyState
          as="h1"
          title="Order not found"
          text="We couldn’t find this order. It may belong to another account."
          actions={
            <>
              <PillButton to={MY_SHOP_ORDERS} variant="outline" icon={null}>
                My Orders
              </PillButton>
              <PillButton to={paths.shop}>Shop Now</PillButton>
            </>
          }
        />
      </Box>
    </Box>
  );
}

/** Desktop shop order confirmation + tracking (/shop/orders/:orderId). */
export function ShopOrder() {
  const { orderId } = useParams();
  const { getOrder } = useShopOrders();
  const order = getOrder(orderId);
  if (!order) return <NotFound />;

  const pieces = order.lines.reduce((s, l) => s + l.qty, 0);

  return (
    <Box component="section" className="wrap" sx={{ pt: 5, pb: 10 }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2 }}>
        <SectionTitle as="h1" subtitle={`Placed ${order.placedOn}`}>{`#${order.id}`}</SectionTitle>
        <ShopStatusPill status={order.status} />
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4.5 }}>
        <Hero order={order} />
        <section aria-labelledby="so-track" className="fu d1">
          <SectionTitle id="so-track">Track order</SectionTitle>
          <TrackingStepper order={order} />
        </section>
        <GridContainer columnSpacing={{ md: 3, lg: 4 }} rowSpacing={3}>
          <GridItem size={{ xs: 12, md: 7, lg: 8 }} sx={{ minWidth: 0 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4.5 }}>
              <section aria-labelledby="so-items" className="fu d2">
                <SectionTitle id="so-items">{`Items (${pieces})`}</SectionTitle>
                <div style={{ ...whiteCard, padding: '4px 22px' }}>
                  <ShopItemsList lines={order.lines} thumb={72} label={plural(pieces, 'item')} />
                </div>
              </section>
              <section aria-labelledby="so-address" className="fu d3">
                <SectionTitle id="so-address">Delivery address</SectionTitle>
                <div style={{ ...lavenderCard, display: 'flex', alignItems: 'center', gap: 16, padding: '18px 22px' }}>
                  <span aria-hidden style={iconTile(brand.chipTile)}>
                    <Icon name="mapPin" size={22} color={brand.magenta} strokeWidth={1.9} />
                  </span>
                  <p style={{ margin: 0, fontSize: 15.5, lineHeight: 1.5, color: colors.text }}>{order.address}</p>
                </div>
              </section>
            </Box>
          </GridItem>
          <GridItem size={{ xs: 12, md: 5, lg: 4 }}>
            <Box className="fu d4" sx={{ position: 'sticky', top: 96, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <PriceSummary mrpTotal={order.mrpTotal} total={order.total} count={pieces} title="Payment summary" totalLabel={`Paid · ${order.paidWith}`}>
                <SavingsBanner savings={order.mrpTotal - order.total} past />
              </PriceSummary>
              <div style={{ ...whiteCard, display: 'flex', alignItems: 'center', gap: 14, padding: '16px 20px' }}>
                <span aria-hidden style={iconTile(brand.pinkCard, 42)}>
                  <Icon name="creditCard" size={20} color={brand.plum} strokeWidth={1.9} />
                </span>
                <span style={{ fontSize: 15 }}>
                  <span style={{ display: 'block', fontWeight: 700 }}>Payment</span>
                  <span style={{ color: colors.textMuted }}>
                    {order.paidWith} · {rs(order.total)}
                  </span>
                </span>
              </div>
            </Box>
          </GridItem>
        </GridContainer>
      </Box>
    </Box>
  );
}
