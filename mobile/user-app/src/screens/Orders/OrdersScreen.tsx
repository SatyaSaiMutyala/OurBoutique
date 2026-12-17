import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { OrderCard, type OrderCardAction } from '../../components/account';
import { Tabs, type TabItem } from '../../components/common';
import { FadeInUp, FadeIn } from '../../components/animations';
import { IconButton } from '../../components/common';
import { useSnackbar } from '../../components/feedback';
import { GradientHeader, ResponsiveContainer, ResponsiveGrid, Screen } from '../../components/layout';
import { profileMeasurements } from '../../contract';
import { savedMeasurementsSummary } from '../../data/account';
import { useOrders } from '../../store';
import { isOrderActive, orderStage, orderTotal } from '../../utils/orders';
import { useResponsive } from '../../hooks/useResponsive';
import { Routes } from '../../navigation/routes';
import type { MainTabScreenProps } from '../../navigation/types';
import { colors, createStyles } from '../../theme';
import type { Order } from '../../types/models';
import { formatINR } from '../../utils/format';
import { SavedMeasurementsRow } from './components/SavedMeasurementsRow';

type OrdersFilter = 'all' | 'active' | 'completed';

const COLUMNS = { phone: 1, tablet: 2 } as const;

export default function OrdersScreen({ navigation }: MainTabScreenProps<'Orders'>) {
  const styles = useStyles();
  const { select } = useResponsive();
  const { showSnackbar } = useSnackbar();
  const [filter, setFilter] = useState<OrdersFilter>('all');
  const { orders } = useOrders();
  const totalSpent = orders.filter(o => o.paidOn).reduce((sum, o) => sum + orderTotal(o), 0);

  const activeCount = orders.filter(isOrderActive).length;
  const tabs: TabItem<OrdersFilter>[] = [
    { key: 'all', label: 'All' },
    { key: 'active', label: `Active (${activeCount})` },
    { key: 'completed', label: 'Completed' },
  ];

  const visible = useMemo(
    () => orders.filter(o => (filter === 'all' ? true : filter === 'active' ? isOrderActive(o) : !isOrderActive(o))),
    [filter, orders],
  );
  const columns = select<number>(COLUMNS);
  const measurements = useMemo(() => savedMeasurementsSummary(profileMeasurements(orders)), [orders]);

  const actionsFor = (order: Order): OrderCardAction[] => {
    const invoice: OrderCardAction = {
      label: 'Invoice',
      onPress: () => showSnackbar({ message: `Invoice for #${order.id} will be emailed to you`, type: 'info' }),
    };
    const track: OrderCardAction = { label: 'Track', onPress: () => navigation.navigate(Routes.TrackOrder, { orderId: order.id }) };
    switch (orderStage(order)) {
      case 'requested':
        return [{ label: 'View', primary: true, onPress: () => navigation.navigate(Routes.TrackOrder, { orderId: order.id }) }];
      case 'cancelled':
        return [
          { label: 'Book again', primary: true, onPress: () => navigation.navigate(Routes.BoutiqueDetail, { boutiqueId: order.boutiqueId }) },
          { label: 'Details', onPress: () => navigation.navigate(Routes.TrackOrder, { orderId: order.id }) },
        ];
      case 'paymentDue':
        return [{ label: `Pay ${formatINR(orderTotal(order))}`, primary: true, onPress: () => navigation.navigate(Routes.Payment, { orderId: order.id }) }, track];
      case 'visitScheduled':
      case 'stitching':
      case 'outForDelivery':
        return [{ ...track, primary: true }, invoice];
      case 'delivered':
        return order.rated
          ? [{ label: 'Reorder', primary: true, onPress: () => navigation.navigate(Routes.BoutiqueDetail, { boutiqueId: order.boutiqueId }) }, invoice]
          : [{ label: 'Rate', primary: true, onPress: () => navigation.navigate(Routes.DeliveredRate, { orderId: order.id }) }, invoice];
    }
  };

  const header = (
    <>
      <GradientHeader
        title="My orders"
        subtitle={`${orders.length} orders · ${formatINR(totalSpent)} spent`}
        showBack={false}
        right={
          <IconButton
            icon="filter"
            accessibilityLabel="Filter"
            onPress={() => {
              // Cycles All → Active → Completed (same as the tabs below).
              const next: OrdersFilter = filter === 'all' ? 'active' : filter === 'active' ? 'completed' : 'all';
              setFilter(next);
              showSnackbar({ message: `Showing ${next === 'all' ? 'all' : next} orders`, type: 'info' });
            }}
          />
        }
      />
      <FadeInUp distance={0} style={styles.tabsBand}>
        <ResponsiveContainer>
          <FadeIn>
            <Tabs tabs={tabs} value={filter} onChange={setFilter} style={styles.tabs} />
          </FadeIn>
        </ResponsiveContainer>
      </FadeInUp>
    </>
  );

  return (
    <Screen header={header}>
      <View style={styles.list}>
        <ResponsiveGrid columns={columns} key={`${filter}-${columns}`}>
          {visible.map((order, i) => (
            <FadeInUp key={order.id} index={i + 2} style={styles.cell}>
              <OrderCard
                order={order}
                divider={i >= columns}
                actions={actionsFor(order)}
                style={[styles.cell, i % columns !== 0 && styles.colDivider]}
              />
            </FadeInUp>
          ))}
        </ResponsiveGrid>
      </View>
      <FadeInUp index={7} style={styles.saved}>
        <SavedMeasurementsRow
          title={measurements.title}
          subtitle={measurements.subtitle}
          onView={() => navigation.navigate(Routes.MyMeasurements)}
        />
      </FadeInUp>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  tabsBand: { backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border },
  // The band draws the full-bleed bottom border; the tabs' own border would double it.
  tabs: { borderBottomWidth: 0 },
  list: { backgroundColor: colors.surface },
  cell: { flex: 1 },
  colDivider: { borderLeftWidth: 1, borderLeftColor: colors.border },
  saved: { marginTop: s(8) },
}));
