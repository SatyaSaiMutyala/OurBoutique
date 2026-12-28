import type { ComponentType } from 'react';
import { View } from 'react-native';
import { useOrders } from '../../store/OrdersProvider';
import { colors, createStyles } from '../../theme';
import type { VendorOrder } from '../../types/models';
import { AppText, Icon } from '../common';
import { GradientHeader, Screen } from '../layout';

type OrderRoute = { route: { params?: { orderId?: string } } };

/** While the orders load (or the order isn't the boutique's): the header and a short message, never a blank screen. */
function OrderUnavailable({ loading }: { loading: boolean }) {
  const styles = useStyles();
  return (
    <Screen header={<GradientHeader title="Order" />}>
      <View style={styles.root}>
        <Icon name={loading ? 'loader' : 'clipboard'} size={30} color="primary" strokeWidth={1.8} />
        <AppText size={17} weight="bold" align="center" accessibilityRole="header">
          {loading ? 'Loading the order…' : 'Order not found'}
        </AppText>
        <AppText size={13.5} color="textMuted" align="center">
          {loading ? 'One moment while we fetch the latest status.' : 'Pull down to refresh, or open it again from Orders.'}
        </AppText>
      </View>
    </Screen>
  );
}

/**
 * An order screen gets the order from the route's `orderId` (the newest order when none is given).
 * Until the orders have loaded, the screen shows a short message instead.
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
