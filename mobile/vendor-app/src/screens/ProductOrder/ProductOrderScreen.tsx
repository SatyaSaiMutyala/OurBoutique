import { Image, View } from 'react-native';
import { AppText, Button, InfoBanner, Section } from '../../components/common';
import { GradientHeader, Screen, StickyFooter } from '../../components/layout';
import { KeyValueRow, OrderStatusStepper } from '../../components/orders';
import { useState } from 'react';
import { SHOP_ORDER_STEPS } from '../../contract';
import { dressCommissionPct } from '../../data/products';
import type { RootStackScreenProps } from '../../navigation/types';
import { OrderDetailSkeleton } from '../../components/feedback';
import { useProducts } from '../../store';
import { colors, createStyles } from '../../theme';
import type { ProductOrderStatus } from '../../types/models';
import { formatINR } from '../../utils/format';
import { OrdersEmpty } from '../Orders/components/OrdersEmpty';

const STEPS = ['New', 'Packed', 'Collected', 'Delivered'] as const;

const NEXT: Record<ProductOrderStatus, { title: string; message: string }> = {
  placed: { title: 'Pack this dress', message: 'Check the size, pack it, then request pickup' },
  packed: { title: 'Pickup requested', message: 'Our delivery partner is coming to your shop · keep the parcel ready' },
  shipped: { title: 'On the way', message: 'Our delivery partner has it · you are paid once it is delivered' },
  delivered: { title: 'Delivered', message: 'Your earning is in your wallet' },
  cancelled: { title: 'Order cancelled', message: 'The customer cancelled before it was packed · the pieces went back on sale' },
};
/** Your part is packed; another boutique in the same order hasn't packed yet. */
const WAITING = { title: 'Packed', message: 'We pick it up once the other boutique packs its part · keep the parcel ready' };

/** One dress order: the partner packs it, our delivery partner collects and delivers. */
export default function ProductOrderScreen({ route }: RootStackScreenProps<'ProductOrder'>) {
  const styles = useStyles();
  const { getProductOrder, markPacked, loading } = useProducts();
  const [packing, setPacking] = useState(false);
  const order = getProductOrder(route.params.orderId);

  if (!order) {
    return (
      <Screen header={<GradientHeader title="Dress order" />}>
        {loading ? (
          <OrderDetailSkeleton label="Loading the dress order" />
        ) : (
          <OrdersEmpty icon="hanger" title="Order not found" message="Go back and open it from Dress orders" />
        )}
      </Screen>
    );
  }

  const cancelled = order.status === 'cancelled';
  const waiting = order.status === 'placed' && order.packed;
  // Your part packed counts as the "Packed" step (we pick up once the other boutique packs too).
  const step = waiting ? 1 : SHOP_ORDER_STEPS.findIndex(s => s.status === order.status);
  const delivered = order.status === 'delivered';
  const { earning } = order;

  const pack = async () => {
    setPacking(true);
    await markPacked(order.id);
    setPacking(false);
  };

  return (
    <Screen
      header={
        <GradientHeader title={`#${order.id}`} subtitle={`Ordered ${order.placedOn}`}>
          {cancelled ? null : <OrderStatusStepper steps={STEPS} currentIndex={delivered ? STEPS.length : step} />}
        </GradientHeader>
      }
      footer={
        order.status === 'placed' && !order.packed ? (
          <StickyFooter>
            <Button title="Packed · Request pickup" iconLeft="truck" onPress={pack} disabled={packing} />
          </StickyFooter>
        ) : undefined
      }
    >
      <InfoBanner
        tone={delivered ? 'promo' : 'amber'}
        icon={delivered ? 'check' : cancelled ? 'close' : order.status === 'placed' && !waiting ? 'clipboard' : 'truck'}
        driving={order.status === 'shipped'}
        {...(waiting ? WAITING : order.status === 'placed' && order.lines.length > 1 ? { title: 'Pack these dresses', message: NEXT.placed.message } : NEXT[order.status])}
      />
      <Section title={order.lines.length > 1 ? 'Dresses' : 'Dress'} animateIndex={1} contentStyle={styles.lines}>
        {order.lines.map((line, i) => (
          <View key={`${line.productId ?? line.productName}-${line.size}-${i}`} style={styles.item}>
            <Image source={line.photo} style={styles.photo} resizeMode="cover" accessibilityLabel={line.productName} />
            <View style={styles.text}>
              <AppText size={15.5} weight="bold">
                {line.productName}
              </AppText>
              <AppText size={13.5} color="textBody">
                Size {line.size} · Qty {line.qty}
              </AppText>
              <AppText size={15} weight="bold">
                {formatINR(line.price * line.qty)}
              </AppText>
            </View>
          </View>
        ))}
      </Section>
      <Section title="Customer" animateIndex={2}>
        <KeyValueRow label="Name" value={order.customer.name} />
        <KeyValueRow label="Deliver to" value={order.customer.area} />
        <KeyValueRow label="Delivery" value="By our delivery partner" />
      </Section>
      <Section title="Your earning" animateIndex={3}>
        <KeyValueRow label="Customer paid" value={formatINR(order.total)} />
        <KeyValueRow label={`Platform commission (${dressCommissionPct()}%, added to your price)`} value={`−${formatINR(order.total - earning)}`} />
        <KeyValueRow
          label={delivered ? 'You earned' : cancelled ? 'You earn (cancelled)' : 'You earn'}
          value={formatINR(cancelled ? 0 : earning)}
          valueColor="success"
          valueWeight="bold"
        />
      </Section>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  lines: { gap: s(14) },
  item: { flexDirection: 'row', gap: s(14), alignItems: 'center' },
  photo: { width: s(84), height: s(105), borderRadius: s(12), backgroundColor: colors.surfaceMuted },
  text: { flex: 1, minWidth: 0, gap: s(5) },
}));
