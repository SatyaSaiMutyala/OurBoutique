import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { AppText, Tabs, type IconName, type TabItem } from '../../components/common';
import { FadeInUp } from '../../components/animations';
import { OrderCardShimmer } from '../../components/orders';
import { GradientHeader, ResponsiveGrid, Screen } from '../../components/layout';
import { Pill, WorkOrderRow, shortDay, type PillTone } from '../../components/work';
import { useResponsive } from '../../hooks/useResponsive';
import { Routes } from '../../navigation/routes';
import type { MainTabScreenProps, OrdersTabKey } from '../../navigation/types';
import { useOrders } from '../../store';
import { colors, createStyles } from '../../theme';
import type { OrderStage, VendorOrder } from '../../types/models';
import { formatINR } from '../../utils/format';
import { STAGE_LABELS, isActiveOrder, isClosedOrder, orderValue } from '../../utils/orders';
import { OrdersEmpty } from './components/OrdersEmpty';

type OrdersTab = OrdersTabKey;

const IN_TAB: Record<OrdersTab, (o: VendorOrder) => boolean> = {
  new: o => o.stage === 'request',
  active: isActiveOrder,
  completed: isClosedOrder,
};

const EMPTY: Record<OrdersTab, { icon: IconName; title: string; message: string }> = {
  new: { icon: 'bell', title: 'No new requests', message: 'New booking requests from customers show up here' },
  active: { icon: 'scissors', title: 'No active orders', message: 'Orders you accept stay here until they are delivered' },
  completed: { icon: 'check', title: 'No completed orders yet', message: 'Delivered orders and their earnings show up here' },
};

const STAGE_TONE: Record<OrderStage, PillTone> = {
  request: 'accent',
  accepted: 'info',
  awaitingPayment: 'warning',
  fabricCollected: 'violet',
  cutting: 'violet',
  stitching: 'violet',
  qualityCheck: 'violet',
  ready: 'success',
  outForDelivery: 'brand',
  delivered: 'success',
  rejected: 'neutral',
  cancelled: 'neutral',
};

const COLUMNS = { phone: 1, tablet: 2 } as const;

function subtitleOf(order: VendorOrder) {
  switch (order.stage) {
    case 'request':
      return [order.title, order.area, order.distanceKm !== undefined ? `${order.distanceKm} km` : ''].filter(Boolean).join(' · ');
    case 'accepted':
      return `${order.title} · Visit ${order.visit.date}, ${order.visit.time}`;
    case 'delivered':
      return `${order.title} · Delivered ${order.deliveredAt?.split(' · ')[0] ?? ''}`.trim();
    case 'rejected':
    case 'cancelled':
      return order.title;
    default:
      return `${order.title} · Due ${shortDay(order.dueDate)}`;
  }
}

/** Orders tab: every order by status (new requests, in progress, completed). */
export default function OrdersScreen({ navigation, route }: MainTabScreenProps<'Orders'>) {
  const styles = useStyles();
  const { select } = useResponsive();
  const { orders, loading } = useOrders();
  const counts = useMemo(
    () => ({
      new: orders.filter(IN_TAB.new).length,
      active: orders.filter(IN_TAB.active).length,
      completed: orders.filter(IN_TAB.completed).length,
    }),
    [orders],
  );
  const requestedTab = route.params?.tab;
  const [tab, setTab] = useState<OrdersTab>(() => requestedTab ?? (orders.some(IN_TAB.new) ? 'new' : 'active'));

  // Home shortcuts ("New orders", "Today’s visits", "See all") open a specific segment.
  useEffect(() => {
    if (!requestedTab) return;
    setTab(requestedTab);
    navigation.setParams({ tab: undefined });
  }, [requestedTab, navigation]);

  const tabs: TabItem<OrdersTab>[] = [
    { key: 'new', label: loading ? 'New' : `New (${counts.new})` },
    { key: 'active', label: loading ? 'Active' : `Active (${counts.active})` },
    { key: 'completed', label: loading ? 'Completed' : `Completed (${counts.completed})` },
  ];
  const visible = orders.filter(IN_TAB[tab]);
  const columns = select<number>(COLUMNS);

  const open = (order: VendorOrder) =>
    order.stage === 'request'
      ? navigation.navigate(Routes.IncomingOrder, { orderId: order.id })
      : navigation.navigate(Routes.OrderDetails, { orderId: order.id });

  const header = (
    <>
      <GradientHeader
        title="Orders"
        subtitle={loading ? 'Loading your orders…' : `${counts.new} new · ${counts.active} active · ${counts.completed} completed`}
        showBack={false}
      />
      <FadeInUp distance={0}>
        <Tabs tabs={tabs} value={tab} onChange={setTab} />
      </FadeInUp>
    </>
  );

  return (
    <Screen header={header}>
      {loading ? (
        <OrderCardShimmer />
      ) : visible.length === 0 ? (
        <OrdersEmpty {...EMPTY[tab]} />
      ) : (
        <View style={styles.list}>
          <ResponsiveGrid columns={columns} key={`${tab}-${columns}`}>
            {visible.map((order, i) => (
              <FadeInUp key={order.id} index={i + 2} style={[styles.cell, i % columns !== 0 && styles.colDivider]}>
                <WorkOrderRow
                  order={order}
                  subtitle={subtitleOf(order)}
                  divider={i >= columns}
                  onPress={() => open(order)}
                  right={
                    <View style={styles.right}>
                      <AppText size={14.5} weight="bold">
                        {formatINR(orderValue(order))}
                      </AppText>
                      <Pill label={STAGE_LABELS[order.stage]} tone={STAGE_TONE[order.stage]} size={10.5} style={styles.pill} />
                    </View>
                  }
                />
              </FadeInUp>
            ))}
          </ResponsiveGrid>
        </View>
      )}
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  list: { marginTop: s(8), backgroundColor: colors.surface },
  cell: { flex: 1 },
  colDivider: { borderLeftWidth: 1, borderLeftColor: colors.border },
  right: { alignItems: 'flex-end', gap: s(6) },
  pill: { alignSelf: 'flex-end' },
}));
