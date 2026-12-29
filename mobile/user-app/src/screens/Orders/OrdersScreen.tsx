import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { AppTabs, OrderCard, type OrderCardAction } from '../../components/account';
import { FadeInUp } from '../../components/animations';
import { AppText, type TabItem } from '../../components/common';
import { useSnackbar } from '../../components/feedback';
import { AppHeader, ResponsiveGrid, Screen } from '../../components/layout';
import { OrderCardShimmer } from '../../components/orders';
import { ShopOrderCard } from '../../components/shop';
import { profileMeasurements } from '../../contract';
import { savedMeasurementsSummary } from '../../data/account';
import { useGoToTab } from '../../navigation/goToTab';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { useOrders, useShop } from '../../store';
import { brand, createStyles } from '../../theme';
import type { Order } from '../../types/models';
import { formatINR } from '../../utils/format';
import { isOrderActive, orderStage, orderTotal } from '../../utils/orders';
import { EmptyOrders } from './components/EmptyOrders';
import { SavedMeasurementsRow } from './components/SavedMeasurementsRow';

type OrdersKind = 'tailoring' | 'shop';
type OrdersFilter = 'all' | 'active' | 'completed';

const COLUMNS = { phone: 1, tablet: 2 } as const;
const KINDS: TabItem<OrdersKind>[] = [
  { key: 'tailoring', label: 'Tailoring' },
  { key: 'shop', label: 'Shop' },
];

/** My Orders: Tailoring (All / Active / Completed) and Shop (dresses bought in Shop Now, `tab: 'shop'`). */
export default function OrdersScreen({ navigation, route }: RootStackScreenProps<'Orders'>) {
  const styles = useStyles();
  const goToTab = useGoToTab();
  const { showSnackbar } = useSnackbar();
  const { orders, loading } = useOrders();
  const { orders: shopOrders, ordersLoading: shopLoading } = useShop();
  const kind = route.params?.tab ?? 'tailoring';
  const [filter, setFilter] = useState<OrdersFilter>('all');

  const totalSpent = orders.filter(o => o.paidOn).reduce((sum, o) => sum + orderTotal(o), 0);
  const filters: TabItem<OrdersFilter>[] = [
    { key: 'all', label: 'All' },
    { key: 'active', label: `Active (${orders.filter(isOrderActive).length})` },
    { key: 'completed', label: 'Completed' },
  ];
  const visible = useMemo(
    () => orders.filter(o => filter === 'all' || (filter === 'active') === isOrderActive(o)),
    [filter, orders],
  );
  const measured = useMemo(() => savedMeasurementsSummary(profileMeasurements(orders)), [orders]);

  const openTrack = (order: Order) => navigation.navigate(Routes.TrackOrder, { orderId: order.id });
  const actionsFor = (order: Order): OrderCardAction[] => {
    const invoice: OrderCardAction = {
      label: 'Invoice',
      onPress: () => showSnackbar({ message: `Invoice for #${order.id} will be emailed to you`, type: 'info' }),
    };
    const track: OrderCardAction = { label: 'Track', onPress: () => openTrack(order) };
    const services = () => navigation.navigate(Routes.BoutiqueDetail, { boutiqueId: order.boutiqueId, tab: 'Services' });
    switch (orderStage(order)) {
      case 'requested':
        return [{ label: 'View', primary: true, onPress: () => openTrack(order) }];
      case 'cancelled':
        return [
          { label: 'Book again', primary: true, onPress: services },
          { label: 'Details', onPress: () => openTrack(order) },
        ];
      case 'paymentDue':
        return [{ label: `Pay ${formatINR(orderTotal(order))}`, primary: true, onPress: () => navigation.navigate(Routes.Payment, { orderId: order.id }) }, track];
      case 'visitScheduled':
      case 'stitching':
      case 'outForDelivery':
        return [{ ...track, primary: true }, invoice];
      case 'delivered':
        return order.rated
          ? [{ label: 'Reorder', primary: true, onPress: services }, invoice]
          : [{ label: 'Rate', primary: true, onPress: () => navigation.navigate(Routes.DeliveredRate, { orderId: order.id }) }, invoice];
    }
  };

  // No "0 orders" while they are still loading.
  const subtitle =
    kind === 'tailoring'
      ? loading
        ? 'Loading your orders…'
        : `${orders.length} orders · ${formatINR(totalSpent)} spent`
      : shopLoading
        ? 'Loading your orders…'
        : `${shopOrders.length} dress order${shopOrders.length === 1 ? '' : 's'}`;

  return (
    <Screen header={<AppHeader title="My Orders" subtitle={subtitle} />} tabBar={Routes.Account} gutter>
      <FadeInUp>
        <AppTabs variant="segmented" accessibilityLabel="Order type" tabs={KINDS} value={kind} onChange={tab => navigation.setParams({ tab })} />
      </FadeInUp>

      {kind === 'tailoring' ? (
        <>
          <FadeInUp index={1} style={styles.gap}>
            <AppTabs accessibilityLabel="Order filter" tabs={filters} value={filter} onChange={setFilter} />
          </FadeInUp>
          {loading ? (
            <OrderCardShimmer />
          ) : visible.length ? (
            <ResponsiveGrid key={filter} columns={COLUMNS} gap={12} style={styles.gap}>
              {visible.map((order, i) => (
                <FadeInUp key={order.id} index={i + 2}>
                  <OrderCard order={order} actions={actionsFor(order)} onPress={() => openTrack(order)} />
                </FadeInUp>
              ))}
            </ResponsiveGrid>
          ) : orders.length ? (
            <AppText size={13.5} color={brand.textMuted} align="center" style={styles.none}>
              No orders here yet.
            </AppText>
          ) : (
            <EmptyOrders
              title="No tailoring orders yet"
              text="Book a tailor — they visit your home, take measurements and stitch your design."
              cta="Book Tailor"
              onPress={() => goToTab(Routes.Tailoring)}
            />
          )}
          <FadeInUp index={7} style={styles.measured}>
            <SavedMeasurementsRow subtitle={measured} onView={() => navigation.navigate(Routes.MyMeasurements)} />
          </FadeInUp>
        </>
      ) : shopLoading ? (
        <OrderCardShimmer />
      ) : shopOrders.length ? (
        <View style={styles.shop}>
          <ResponsiveGrid columns={COLUMNS} gap={12}>
            {shopOrders.map((order, i) => (
              <FadeInUp key={order.id} index={i + 1}>
                <ShopOrderCard order={order} onPress={() => navigation.navigate(Routes.ShopOrder, { orderId: order.id })} />
              </FadeInUp>
            ))}
          </ResponsiveGrid>
        </View>
      ) : (
        <EmptyOrders
          title="No dress orders yet"
          text="Dresses you buy from our partner boutiques will show up here with live tracking."
          cta="Shop Now"
          onPress={() => goToTab(Routes.Shop)}
        />
      )}
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  gap: { marginTop: s(14) },
  shop: { marginTop: s(16) },
  none: { paddingVertical: s(32) },
  measured: { marginTop: s(18) },
}));
