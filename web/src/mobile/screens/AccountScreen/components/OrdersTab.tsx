import { useMemo, useState } from 'react';
import { useMediaQuery } from '@mui/material';
import { useSearchParams } from 'react-router-dom';
import { Icon } from '../../../../components/common';
import { useSnackbar } from '../../../../components/feedback';
import { paths } from '../../../../constants/routes';
import { useOrders, useProfileMeasurements, useShopOrders } from '../../../../store';
import type { Order } from '../../../../types/models';
import { formatINR } from '../../../../utils/format';
import { customerStage, isOrderActive, orderTotal } from '../../../../utils/orders';
import { AppHeader, AppScreen, AppText } from '../../../components';
import { PillButton } from '../../../components/brand';
import { app } from '../../../theme';
import { ShopOrderCard } from '../../ShopOrderScreen';
import { AppTabs, type TabItem } from './AppTabs';
import { OrderCard, type OrderCardAction } from './OrderCard';
import { SavedMeasurementsRow } from './SavedMeasurementsRow';
import { fadeInUp, serifTitle, tabId, tabPanelId } from './tokens';

type OrdersKind = 'tailoring' | 'shop';
type OrdersFilter = 'all' | 'active' | 'completed';

const ID = 'my-orders';
const gutter = app.brand.gutter;

/** Empty state card: plum icon on a pink tile, serif line, plum pill CTA. */
function EmptyOrders({ title, text, cta, to }: { title: string; text: string; cta: string; to: string }) {
  return (
    <div
      className="fu d2"
      style={{
        margin: `16px ${gutter}px 0`,
        padding: '28px 18px',
        borderRadius: 16,
        background: app.brand.lavenderCard,
        border: `1px solid ${app.brand.cardBorder}`,
        textAlign: 'center',
      }}
    >
      <span
        aria-hidden
        className="pop"
        style={{
          width: 72,
          height: 72,
          margin: '0 auto',
          borderRadius: '50%',
          background: app.brand.pinkCard,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name="bag" size={34} color={app.brand.plum} strokeWidth={1.7} />
      </span>
      <h2 style={{ ...serifTitle(20), marginTop: 14 }}>{title}</h2>
      <AppText size={13.5} color={app.brand.textMuted} lineHeight={19} style={{ margin: '6px auto 16px', maxWidth: 280 }}>
        {text}
      </AppText>
      <PillButton to={to}>{cta}</PillButton>
    </div>
  );
}

/**
 * /account/orders "My Orders": Tailoring (stitching orders, All / Active / Completed, track / pay links)
 * and Shop (dresses bought in Shop Dresses). `?tab=shop` opens the Shop tab.
 */
export function OrdersTab() {
  const { showInfo } = useSnackbar();
  const { orders } = useOrders();
  const { orders: shopOrders } = useShopOrders();
  const measured = useProfileMeasurements();
  const [params, setParams] = useSearchParams();
  const kind: OrdersKind = params.get('tab') === 'shop' ? 'shop' : 'tailoring';
  const [filter, setFilter] = useState<OrdersFilter>('all');
  const columns = useMediaQuery('(min-width:600px)', { noSsr: true }) ? 2 : 1;

  const setKind = (k: OrdersKind) => setParams(k === 'shop' ? { tab: 'shop' } : {}, { replace: true });

  const totalSpent = orders.filter(o => o.paidOn).reduce((sum, o) => sum + orderTotal(o), 0);
  const activeCount = orders.filter(isOrderActive).length;
  const kinds: TabItem<OrdersKind>[] = [
    { key: 'tailoring', label: 'Tailoring' },
    { key: 'shop', label: 'Shop' },
  ];
  const filters: TabItem<OrdersFilter>[] = [
    { key: 'all', label: 'All' },
    { key: 'active', label: `Active (${activeCount})` },
    { key: 'completed', label: 'Completed' },
  ];

  const visible = useMemo(
    () => orders.filter(o => (filter === 'all' ? true : filter === 'active' ? isOrderActive(o) : !isOrderActive(o))),
    [filter, orders],
  );

  const actionsFor = (order: Order): OrderCardAction[] => {
    const invoice: OrderCardAction = {
      label: 'Invoice',
      onClick: () => showInfo(`Invoice for #${order.id} will be emailed to you`),
    };
    const track: OrderCardAction = { label: 'Track', to: paths.track(order.id) };
    switch (customerStage(order)) {
      case 'requested':
        return [{ label: 'View', primary: true, to: paths.track(order.id) }];
      case 'cancelled':
        return [
          { label: 'Book again', primary: true, to: paths.boutiqueServices(order.boutiqueId) },
          { label: 'Details', to: paths.track(order.id) },
        ];
      case 'paymentDue':
        return [{ label: `Pay ${formatINR(orderTotal(order))}`, primary: true, to: paths.pay(order.id) }, track];
      case 'visitScheduled':
      case 'stitching':
      case 'outForDelivery':
        return [{ ...track, primary: true }, invoice];
      case 'delivered':
        return order.rating
          ? [{ label: 'Reorder', primary: true, to: paths.boutiqueServices(order.boutiqueId) }, invoice]
          : [{ label: 'Rate', primary: true, to: paths.delivered(order.id) }, invoice];
    }
  };

  const subtitle =
    kind === 'tailoring'
      ? `${orders.length} orders · ${formatINR(totalSpent)} spent`
      : `${shopOrders.length} dress order${shopOrders.length === 1 ? '' : 's'}`;

  return (
    <AppScreen header={<AppHeader title="My Orders" subtitle={subtitle} backTo={paths.account()} />} padding="4px 0 28px">
      <div className="fu" style={{ padding: `0 ${gutter}px` }}>
        <AppTabs label="Order type" variant="segmented" idPrefix={ID} tabs={kinds} value={kind} onChange={setKind} />
      </div>

      <div id={tabPanelId(ID)} role="tabpanel" aria-labelledby={tabId(ID, kind)}>
        {kind === 'tailoring' ? (
          <>
            <div className="fu d1" style={{ padding: `14px ${gutter}px 0` }}>
              <AppTabs label="Order filter" tabs={filters} value={filter} onChange={setFilter} />
            </div>
            <section aria-label="Tailoring orders" style={{ padding: `14px ${gutter}px 0` }}>
              <div key={`${filter}-${columns}`} style={{ display: 'grid', gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gap: 12 }}>
                {visible.map((order, i) => (
                  <div key={order.id} className={fadeInUp(i + 2)}>
                    <OrderCard order={order} actions={actionsFor(order)} />
                  </div>
                ))}
              </div>
              {visible.length === 0 && orders.length > 0 && (
                <AppText size={13.5} color={app.brand.textMuted} align="center" style={{ padding: '18px 0' }}>
                  No orders here yet.
                </AppText>
              )}
            </section>
            {orders.length === 0 && (
              <EmptyOrders
                title="No tailoring orders yet"
                text="Book a tailor — they visit your home, take measurements and stitch your design."
                cta="Book Tailor"
                to={paths.tailoring}
              />
            )}
            <div className={fadeInUp(7)} style={{ margin: `18px ${gutter}px 0` }}>
              <SavedMeasurementsRow
                title="My measurements"
                subtitle={
                  measured.length
                    ? `${measured.map(p => p.person).join(', ')} · taken by your tailor`
                    : 'Taken by your tailor at the home visit'
                }
                viewTo={paths.account('measurements')}
              />
            </div>
          </>
        ) : shopOrders.length ? (
          <section aria-label="Dress orders" style={{ padding: `16px ${gutter}px 0`, display: 'grid', gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gap: 12 }}>
            {shopOrders.map((order, i) => (
              <div key={order.id} className={fadeInUp(i + 1)}>
                <ShopOrderCard order={order} />
              </div>
            ))}
          </section>
        ) : (
          <EmptyOrders
            title="No dress orders yet"
            text="Dresses you buy from our partner boutiques will show up here with live tracking."
            cta="Shop Dresses"
            to={paths.shop}
          />
        )}
      </div>
    </AppScreen>
  );
}
