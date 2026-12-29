import type { ComponentType } from 'react';
import { View } from 'react-native';
import { useOrders } from '../../store/OrdersProvider';
import { colors, createStyles } from '../../theme';
import type { VendorOrder } from '../../types/models';
import { AppText, Icon } from '../common';
import { OrderDetailSkeleton } from '../feedback/skeletons';
import { GradientHeader, Screen } from '../layout';

type OrderRoute = { route: { params?: { orderId?: string } } };

/** While the orders load: the header and the order's shape in shimmer; when it isn't the boutique's: a short message. */
function OrderUnavailable({ loading }: { loading: boolean }) {
  const styles = useStyles();
  return (
    <Screen header={<GradientHeader title="Order" />}>
      {loading ? (
        <OrderDetailSkeleton />
      ) : (
        <View style={styles.root}>
          <Icon name="clipboard" size={30} color="primary" strokeWidth={1.8} />
          <AppText size={17} weight="bold" align="center" accessibilityRole="header">
            Order not found
          </AppText>
          <AppText size={13.5} color="textMuted" align="center">
            Pull down to refresh, or open it again from Orders.
          </AppText>
        </View>
      )}
    </Screen>
  );
}

/**
 * An order screen gets the order from the route's `orderId` (the newest order when none is given).
 * Until the orders have loaded, the screen shows a shimmer in the order's shape instead.
 */
export function withOrder<P extends OrderRoute>(Content: ComponentType<P & { order: VendorOrder }>) {
  function OrderScreen(props: P) {
    const { orders, getOrder, loading } = useOrders();
    const id = props.route.params?.orderId;
    const order = id ? getOrder(id) : orders[0];
    return order ? <Content {...props} order={order} /> : <OrderUnavailable loading={loading} />;
  }
  OrderScreen.displayName = `withOrder(${Content.displayName ?? Content.name})`;
  return OrderScreen;
}

const useStyles = createStyles(({ s }) => ({
  root: { alignItems: 'center', gap: s(10), paddingVertical: s(48), paddingHorizontal: s(24), backgroundColor: colors.surface },
}));
