import { Image, View } from 'react-native';
import { AppText, Button, InfoBanner, Section } from '../../components/common';
import { useSnackbar } from '../../components/feedback';
import { GradientHeader, Screen, StickyFooter } from '../../components/layout';
import { KeyValueRow, OrderStatusStepper } from '../../components/orders';
import { SHOP_ORDER_STEPS, shopEarning, type ShopOrderStatus } from '../../contract';
import { DRESS_COMMISSION_PCT } from '../../data/products';
import type { RootStackScreenProps } from '../../navigation/types';
import { useProducts } from '../../store';
import { colors, createStyles } from '../../theme';
import { formatINR } from '../../utils/format';
import { OrdersEmpty } from '../Orders/components/OrdersEmpty';

const STEPS = ['New', 'Packed', 'Collected', 'Delivered'] as const;

const NEXT: Record<ShopOrderStatus, { title: string; message: string }> = {
  placed: { title: 'Pack this dress', message: 'Check the size, pack it, then request pickup' },
  packed: { title: 'Pickup requested', message: 'Our delivery partner is coming to your shop · keep the parcel ready' },
  shipped: { title: 'On the way', message: 'Our delivery partner has it · you are paid once it is delivered' },
  delivered: { title: 'Delivered', message: 'Your earning is in your wallet' },
};

/** One dress order: the partner packs it, our delivery partner collects and delivers. */
export default function ProductOrderScreen({ route }: RootStackScreenProps<'ProductOrder'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { getProductOrder, markPacked } = useProducts();
  const order = getProductOrder(route.params.orderId);

  if (!order) {
    return (
      <Screen header={<GradientHeader title="Dress order" />}>
        <OrdersEmpty icon="hanger" title="Order not found" message="Go back and open it from Dress orders" />
      </Screen>
    );
  }

  const step = SHOP_ORDER_STEPS.findIndex(s => s.status === order.status);
  const delivered = order.status === 'delivered';
  const earning = shopEarning(order.unitPrice, order.qty);

  const pack = () => {
    const ok = markPacked(order.id);
    showSnackbar(
      ok
        ? { message: 'Packed · our delivery partner is coming to collect it', type: 'success' }
        : { message: 'This order is already packed', type: 'error' },
    );
  };

  return (
    <Screen
      header={
        <GradientHeader title={`#${order.id}`} subtitle={`Ordered ${order.placedOn}`}>
          <OrderStatusStepper steps={STEPS} currentIndex={delivered ? STEPS.length : step} />
        </GradientHeader>
      }
      footer={
        order.status === 'placed' ? (
          <StickyFooter>
            <Button title="Packed · Request pickup" iconLeft="truck" onPress={pack} />
          </StickyFooter>
        ) : undefined
      }
    >
      <InfoBanner
        tone={delivered ? 'promo' : 'amber'}
        icon={delivered ? 'check' : order.status === 'placed' ? 'clipboard' : 'truck'}
        driving={order.status === 'shipped'}
        {...NEXT[order.status]}
      />
      <Section title="Dress" animateIndex={1} contentStyle={styles.item}>
        <Image source={order.photo} style={styles.photo} resizeMode="cover" accessibilityLabel={order.productName} />
        <View style={styles.text}>
          <AppText size={15.5} weight="bold">
            {order.productName}
          </AppText>
          <AppText size={13.5} color="textBody">
            Size {order.size} · Qty {order.qty}
          </AppText>
          <AppText size={15} weight="bold">
            {formatINR(order.total)}
          </AppText>
        </View>
      </Section>
      <Section title="Customer" animateIndex={2}>
        <KeyValueRow label="Name" value={order.customer.name} />
        <KeyValueRow label="Deliver to" value={order.customer.area} />
        <KeyValueRow label="Delivery" value="By our delivery partner" />
      </Section>
      <Section title="Your earning" animateIndex={3}>
        <KeyValueRow label="Customer paid" value={formatINR(order.total)} />
        <KeyValueRow label={`Platform commission (${DRESS_COMMISSION_PCT}%, added to your price)`} value={`−${formatINR(order.total - earning)}`} />
        <KeyValueRow label={delivered ? 'You earned' : 'You earn'} value={formatINR(earning)} valueColor="success" valueWeight="bold" />
      </Section>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  item: { flexDirection: 'row', gap: s(14), alignItems: 'center' },
  photo: { width: s(84), height: s(105), borderRadius: s(12), backgroundColor: colors.surfaceMuted },
  text: { flex: 1, minWidth: 0, gap: s(5) },
}));
