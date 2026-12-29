import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { AppText, IconButton } from '../../components/common';
import { BoardSkeleton, useSnackbar } from '../../components/feedback';
import { GradientHeader, Screen } from '../../components/layout';
import { Pill, WorkOrderRow, boardSubtitle, type PillTone } from '../../components/work';
import { Routes } from '../../navigation/routes';
import type { MainTabScreenProps } from '../../navigation/types';
import { useOrders } from '../../store';
import { colors, createStyles } from '../../theme';
import type { VendorOrder } from '../../types/models';
import { boardColumnOf, isActiveOrder, type BoardColumn } from '../../utils/orders';
import { BoardSection } from './components/BoardSection';
import { FilterChips, type FilterChip } from './components/FilterChips';
import { FadeIn } from '../../components/animations';

type Filter = 'all' | 'dueToday' | 'fastrack' | 'late';

const FILTERS: Record<Filter, (o: VendorOrder) => boolean> = {
  all: () => true,
  dueToday: o => !!o.dueToday,
  fastrack: o => o.speed === 'fastrack',
  late: o => !!o.late,
};

const COLUMNS: { key: BoardColumn; title: string; dot: string }[] = [
  { key: 'awaitingPayment', title: 'Awaiting payment', dot: colors.warning },
  { key: 'stitching', title: 'Stitching', dot: colors.accent },
  { key: 'qualityCheck', title: 'Quality check', dot: colors.star },
  { key: 'ready', title: 'Ready for delivery', dot: colors.success },
];

/** Right-hand tag of a board row. */
function rowTag(order: VendorOrder): { label: string; tone: PillTone; fastrack?: boolean } | undefined {
  if (order.stage === 'awaitingPayment') return { label: 'Awaiting payment', tone: 'warning' };
  if (order.stage === 'ready' || order.stage === 'outForDelivery') return { label: 'Ready', tone: 'success' };
  if (order.dueToday) return { label: 'Today', tone: 'accent' };
  if (order.speed === 'fastrack') return { label: 'Fastrack', tone: 'violet', fastrack: true };
  return undefined;
}

/** Work board (design 13): active orders grouped by stage, with quick filters. */
export default function WorkBoardScreen({ navigation }: MainTabScreenProps<'Work'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { orders, loading } = useOrders();
  const [filter, setFilter] = useState<Filter>('all');

  const active = useMemo(() => orders.filter(isActiveOrder), [orders]);
  // The board starts at the visit (awaiting payment); accepted orders wait on Orders → Active.
  const board = useMemo(() => active.filter(o => boardColumnOf(o.stage)), [active]);
  const dueTodayCount = board.filter(FILTERS.dueToday).length;

  const chips: FilterChip<Filter>[] = [
    { key: 'all', label: 'All', count: loading ? undefined : board.length },
    { key: 'dueToday', label: 'Due today', count: loading ? undefined : board.filter(FILTERS.dueToday).length },
    { key: 'fastrack', label: 'Fastrack', count: loading ? undefined : board.filter(FILTERS.fastrack).length },
    { key: 'late', label: 'Late', count: loading ? undefined : board.filter(FILTERS.late).length },
  ];

  const visible = board.filter(FILTERS[filter]);
  const sections = COLUMNS.map(col => ({ ...col, orders: visible.filter(o => boardColumnOf(o.stage) === col.key) })).filter(
    sec => sec.orders.length > 0,
  );

  const open = (order: VendorOrder) => {
    switch (boardColumnOf(order.stage)) {
      case 'awaitingPayment':
        return navigation.navigate(Routes.OrderDetails, { orderId: order.id });
      case 'ready':
        return navigation.navigate(Routes.DeliveryHandover, { orderId: order.id });
      default:
        return navigation.navigate(Routes.UpdateStage, { orderId: order.id });
    }
  };

  const header = (
    <>
      <GradientHeader
        title="Work board"
        subtitle={loading ? 'Loading your active orders…' : `${board.length} active orders · ${dueTodayCount} due today`}
        showBack={false}
        right={
          <IconButton
            icon="search"
            accessibilityLabel="Search"
            onPress={() => showSnackbar({ message: 'Search by customer or order # comes with the live app · use the filters below', type: 'info' })}
          />
        }
      />
      <FadeIn>
        <FilterChips chips={chips} value={filter} onChange={setFilter} />
      </FadeIn>
    </>
  );

  return (
    <Screen header={header}>
      {loading ? <BoardSkeleton /> : null}
      {sections.map((sec, i) => (
        <BoardSection
          key={sec.key}
          title={sec.title}
          count={sec.orders.length}
          dotColor={sec.dot}
          animateIndex={i + 2}
          badge={sec.key === 'awaitingPayment' ? <Pill label="Awaiting payment" tone="warning" size={10.5} /> : undefined}
        >
          {sec.orders.map(order => {
            const tag = rowTag(order);
            return (
              <WorkOrderRow
                key={order.id}
                order={order}
                subtitle={boardSubtitle(order)}
                showProgress
                onPress={() => open(order)}
                right={tag ? <Pill label={tag.label} tone={tag.tone} icon={tag.fastrack ? 'zap' : undefined} size={10.5} /> : undefined}
              />
            );
          })}
        </BoardSection>
      ))}
      {!loading && sections.length === 0 ? (
        <View style={styles.empty}>
          <AppText size={15} weight="bold" align="center">
            {filter === 'all' ? 'No orders on the board' : 'Nothing here right now'}
          </AppText>
          <AppText size={13} color="textMuted" align="center" style={styles.emptySub}>
            {filter === 'all' ? 'Accepted orders show up here once the fabric is collected' : 'Try another filter'}
          </AppText>
        </View>
      ) : null}
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  empty: { marginTop: s(8), backgroundColor: colors.surface, paddingVertical: s(32), paddingHorizontal: s(24) },
  emptySub: { marginTop: s(4) },
}));
