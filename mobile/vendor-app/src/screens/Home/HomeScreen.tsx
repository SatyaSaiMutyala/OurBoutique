import { useMemo } from 'react';
import { createStyles } from '../../theme';
import { AppText, Section } from '../../components/common';
import { Screen } from '../../components/layout';
import { useSnackbar } from '../../components/feedback';
import { useOrders, usePartner } from '../../store';
import { callPartnerSupport } from '../../utils/support';
import { partner } from '../../data/partner';
import { Routes } from '../../navigation/routes';
import type { MainTabScreenProps, OrdersTabKey } from '../../navigation/types';
import type { VendorOrder } from '../../types/models';
import { HomeHeader, ManageGrid, NewRequestBanner, ScheduleRow, type ManageTile } from './components';

type ScheduleItem = { order: VendorOrder; kind: 'visit' | 'delivery' };

/** Partner home (design 08): earnings, new-request alert, shortcuts and today’s schedule. */
export default function HomeScreen({ navigation }: MainTabScreenProps<'Home'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { orders, wallet } = useOrders();
  const { online, setOnline } = usePartner();

  const requests = useMemo(() => orders.filter(o => o.stage === 'request'), [orders]);
  const firstRequest = requests[0];

  const schedule = useMemo<ScheduleItem[]>(
    () => [
      ...orders
        .filter(o => o.visit.isToday && (o.stage === 'request' || o.stage === 'accepted'))
        .map(order => ({ order, kind: 'visit' as const })),
      ...orders.filter(o => o.stage === 'ready' && o.dueToday).map(order => ({ order, kind: 'delivery' as const })),
    ],
    [orders],
  );

  const goTab = (screen: 'Work' | 'Money' | 'Store') => navigation.navigate(Routes.MainTabs, { screen });
  /** Orders tab, opened on the matching segment. */
  const goOrders = (tab: OrdersTabKey) => navigation.navigate(Routes.Orders, { tab });

  // Accepted visits still to do today (requests aren't confirmed yet).
  const visitsToday = schedule.filter(i => i.kind === 'visit' && i.order.stage === 'accepted').length;

  const toggleOnline = () => {
    const next = !online;
    setOnline(next);
    showSnackbar({
      message: next ? 'You’re online · accepting new orders' : 'You’re offline · new orders are paused',
      type: 'info',
    });
  };

  const openSchedule = ({ order, kind }: ScheduleItem) => {
    if (kind === 'delivery') navigation.navigate(Routes.DeliveryHandover, { orderId: order.id });
    else if (order.stage === 'request') navigation.navigate(Routes.IncomingOrder, { orderId: order.id });
    else navigation.navigate(Routes.OrderDetails, { orderId: order.id });
  };

  const tiles: ManageTile[] = [
    { key: 'new', label: 'New\norders', icon: 'clipboard', badge: requests.length, onPress: () => goOrders('new') },
    { key: 'visits', label: 'Today’s\nvisits', icon: 'calendar', badge: visitsToday, onPress: () => goOrders('active') },
    { key: 'work', label: 'Work\nboard', icon: 'scissors', onPress: () => goTab(Routes.Work) },
    { key: 'deliveries', label: 'Deliveries', icon: 'truck', onPress: () => goTab(Routes.Work) },
    { key: 'payouts', label: 'Payouts', icon: 'wallet', onPress: () => goTab(Routes.Money) },
    { key: 'prices', label: 'Prices', icon: 'rupee', onPress: () => navigation.navigate(Routes.PricesBank, { mode: 'manage' }) },
    { key: 'reviews', label: 'Reviews', icon: 'star', onPress: () => navigation.navigate(Routes.Reviews) },
    { key: 'insights', label: 'Insights', icon: 'barChart', onPress: () => goTab(Routes.Money) },
  ];

  return (
    <Screen
      header={
        <HomeHeader
          partner={partner}
          todayEarnings={wallet.todayEarnings}
          monthEarnings={wallet.monthEarnings}
          online={online}
          onToggleOnline={toggleOnline}
          hasNewRequest={!!firstRequest}
          onNotifications={() =>
            firstRequest ? navigation.navigate(Routes.IncomingOrder, { orderId: firstRequest.id }) : goOrders('active')
          }
          onSupport={() => callPartnerSupport(showSnackbar)}
        />
      }
    >
      {firstRequest ? (
        <NewRequestBanner
          order={firstRequest}
          onPress={() => navigation.navigate(Routes.IncomingOrder, { orderId: firstRequest.id })}
        />
      ) : null}

      <ManageGrid tiles={tiles} />

      <Section
        title="Today’s schedule"
        actionLabel="See all"
        onActionPress={() => goOrders('active')}
        padded={false}
        animateIndex={4}
      >
        {schedule.length === 0 ? (
          <AppText size={13} color="textMuted" style={styles.empty}>
            No visits or deliveries left for today
          </AppText>
        ) : (
          schedule.map((item, i) => {
            const { order, kind } = item;
            const time = kind === 'visit' ? order.visit.time : order.deliverAt ?? order.dueDate;
            const subtitle =
              kind === 'visit'
                ? `${order.customer.name} · ${order.title} · ${order.area}`
                : `${order.customer.name} · ${order.title}`;
            return (
              <ScheduleRow
                key={`${kind}-${order.id}`}
                photo={order.customer.avatar}
                title={`${time} · ${kind === 'visit' ? 'Home visit' : 'Delivery'}`}
                subtitle={subtitle}
                kind={kind}
                divider={i > 0}
                index={6 + i}
                onPress={() => openSchedule(item)}
              />
            );
          })
        )}
      </Section>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  empty: { paddingHorizontal: s(16), paddingVertical: s(14) },
}));
