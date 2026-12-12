import { useMemo, useState } from 'react';
import { useMediaQuery } from '@mui/material';
import { useSnackbar } from '../../../../components/feedback';
import { paths } from '../../../../constants/routes';
import { useOrders, useProfileMeasurements } from '../../../../store';
import type { Order } from '../../../../types/models';
import { formatINR } from '../../../../utils/format';
import { customerStage, isOrderActive, orderTotal } from '../../../../utils/orders';
import { AppHeader, AppScreen, IconButton } from '../../../components';
import { app } from '../../../theme';
import { AppTabs, type TabItem } from './AppTabs';
import { OrderCard, type OrderCardAction } from './OrderCard';
import { SavedMeasurementsRow } from './SavedMeasurementsRow';
import { fadeInUp } from './tokens';

type OrdersFilter = 'all' | 'active' | 'completed';

/** Orders tab root (RN screens/Orders): header · All / Active / Completed · order cards · my measurements. */
export function OrdersTab() {
  const { showInfo } = useSnackbar();
  const { orders } = useOrders();
  const measured = useProfileMeasurements();
  const [filter, setFilter] = useState<OrdersFilter>('all');
  const columns = useMediaQuery('(min-width:600px)', { noSsr: true }) ? 2 : 1;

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
          { label: 'Book again', primary: true, to: paths.boutique(order.boutiqueId) },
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
          ? [{ label: 'Reorder', primary: true, to: paths.boutiques }, invoice]
          : [{ label: 'Rate', primary: true, to: paths.delivered(order.id) }, invoice];
    }
  };

  const header = (
    <>
      <AppHeader
        title="My orders"
        subtitle={`${orders.length} orders · ${formatINR(totalSpent)} spent`}
        showBack={false}
        large
        right={<IconButton icon="filter" label="Filter" onClick={() => showInfo('Filters coming soon')} />}
      />
      <div className="fade" style={{ background: app.colors.surface, borderBottom: `1px solid ${app.colors.border}` }}>
        <AppTabs label="Order filter" tabs={tabs} value={filter} onChange={setFilter} />
      </div>
    </>
  );

  return (
    <AppScreen header={header} padding={0}>
      <section aria-label="Orders" style={{ background: app.colors.surface }}>
        <div key={`${filter}-${columns}`} style={{ display: 'grid', gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
          {visible.map((order, i) => (
            <div key={order.id} className={fadeInUp(i + 2)}>
              <OrderCard order={order} divider={i >= columns} colDivider={i % columns !== 0} actions={actionsFor(order)} />
            </div>
          ))}
        </div>
      </section>
      <div className={fadeInUp(7)} style={{ marginTop: 8 }}>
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
    </AppScreen>
  );
}
