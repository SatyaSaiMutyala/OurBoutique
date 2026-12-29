import type { ComponentType } from 'react';
import { useOrders } from '../../store/OrdersProvider';
import type { Order } from '../../types/models';
import { EmptyState } from '../brand';
import { ShimmerGroup } from '../feedback/Shimmer';
import { OrderDetailSkeleton } from '../feedback/skeletons';
import { AppHeader, Screen } from '../layout';

type OrderRoute = { route: { params?: { orderId?: string } } };

/** While her orders load (or an order isn't in her list): the header and a short message, never a blank screen. */
function OrderUnavailable({ loading }: { loading: boolean }) {
  return (
    <Screen header={<AppHeader title="Your order" />} gutter={loading}>
      {loading ? (
        <ShimmerGroup label="Loading your order">
          <OrderDetailSkeleton />
        </ShimmerGroup>
      ) : (
        <EmptyState icon="bag" title="Order not found" message="We couldn’t find this order. Pull down to refresh, or open it again from Orders." />
      )}
    </Screen>
  );
}

/**
 * An order screen gets the order from the route's `orderId` (her latest order when none is given).
 * Until it has loaded, the screen shows a short message instead.
 */
export function withOrder<P extends OrderRoute>(Content: ComponentType<P & { order: Order }>) {
  function OrderScreen(props: P) {
    const { orders, getOrder, loading } = useOrders();
    const id = props.route.params?.orderId;
    const order = id ? getOrder(id) : orders[0];
    return order ? <Content {...props} order={order} /> : <OrderUnavailable loading={loading} />;
  }
  OrderScreen.displayName = `withOrder(${Content.displayName ?? Content.name})`;
  return OrderScreen;
}
