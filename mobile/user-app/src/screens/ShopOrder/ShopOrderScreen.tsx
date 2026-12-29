import { useState } from 'react';
import { View } from 'react-native';
import { StackActions } from '@react-navigation/native';
import { FadeInUp, PopIn } from '../../components/animations';
import { BrandCard, EmptyState, PillButton, SectionTitle } from '../../components/brand';
import { AppText, GradientView, Icon } from '../../components/common';
import { ConfirmSheet } from '../../components/feedback';
import { AppHeader, Screen } from '../../components/layout';
import { OrderLines, PriceDetails, SavingsBanner } from '../../components/shop';
import { SHOP_ORDER_STEPS } from '../../contract';
import { findProduct, SHOP_DELIVERY_NOTE, type ShopOrder } from '../../data/shop';
import { useGoToTab } from '../../navigation/goToTab';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { useShop } from '../../store';
import { brand, brandGradients, colors, createStyles } from '../../theme';
import { rs } from '../../utils/money';
import { ShimmerGroup } from '../../components/feedback/Shimmer';
import { OrderDetailSkeleton } from '../../components/feedback/skeletons';

/** Pink confirmation hero with a popping check. */
function Hero({ order }: { order: ShopOrder }) {
  const styles = useStyles();
  const delivered = order.status === 'delivered';
  const cancelled = order.status === 'cancelled';
  return (
    <GradientView gradient={brandGradients.heroPink} style={styles.hero}>
      <PopIn>
        <GradientView gradient="button" style={styles.check}>
          <Icon name={cancelled ? 'close' : 'check'} size={36} color="white" strokeWidth={2.8} />
        </GradientView>
      </PopIn>
      <AppText family="serif" weight="bold" size={24} color={brand.heading} style={styles.heroTitle}>
        {delivered ? 'Order delivered' : cancelled ? 'Order cancelled' : 'Order placed!'}
      </AppText>
      <AppText size={15} weight="bold" color={brand.plum} letterSpacing={0.3}>
        #{order.id}
      </AppText>
      <AppText size={14} color={brand.textMuted} align="center" style={styles.heroPaid}>
        {cancelled
          ? order.refunded > 0
            ? `${rs(order.refunded)} refunded to your ${order.paidWith} · it reaches you in 5–7 days`
            : (order.cancelReason ?? 'This order was cancelled')
          : `Paid ${rs(order.total)} with ${order.paidWith}`}
      </AppText>
      <View style={styles.heroPill}>
        <Icon name="truck" size={17} color="success" strokeWidth={2} />
        <AppText size={13.5} weight="semibold" color="success">
          {delivered ? 'Delivered · easy 7-day returns' : cancelled ? 'The pieces went back on sale' : SHOP_DELIVERY_NOTE}
        </AppText>
      </View>
    </GradientView>
  );
}

/** Vertical tracking timeline (Order placed → Packed → Shipped → Delivered). */
function Timeline({ order }: { order: ShopOrder }) {
  const styles = useStyles();
  const at = SHOP_ORDER_STEPS.findIndex(x => x.status === order.status);
  const lastIndex = SHOP_ORDER_STEPS.length - 1;
  const caption = (i: number) => {
    const on = order.stepOn[SHOP_ORDER_STEPS[i]!.status];
    if (i <= at && on) return on;
    if (i === 0) return order.placedOn;
    if (i <= at) return 'Done';
    if (order.status === 'cancelled') return 'Cancelled';
    return i === lastIndex ? 'Expected in 3–5 days' : 'Pending';
  };
  return (
    <BrandCard style={styles.timeline}>
      {SHOP_ORDER_STEPS.map((step, i) => {
        const done = i <= at;
        return (
          <View key={step.status} accessible accessibilityLabel={`${step.label}, ${done ? 'done' : 'pending'}`} style={styles.step}>
            <View style={styles.rail}>
              <View style={[styles.dot, done && styles.dotDone]}>{done ? <Icon name="check" size={14} color="white" strokeWidth={3} /> : null}</View>
              {i < lastIndex ? <View style={[styles.line, i < at && styles.lineDone]} /> : null}
            </View>
            <View style={[styles.stepText, i < lastIndex && styles.stepGap]}>
              <AppText size={14.5} weight={done ? 'bold' : 'medium'} color={done ? brand.text : brand.textMuted}>
                {step.label}
              </AppText>
              <AppText size={12.5} color={brand.textMuted} style={styles.caption}>
                {caption(i)}
              </AppText>
            </View>
          </View>
        );
      })}
    </BrandCard>
  );
}

/** Dress order confirmation + tracking. */
export default function ShopOrderScreen({ navigation, route }: RootStackScreenProps<'ShopOrder'>) {
  const styles = useStyles();
  const goToTab = useGoToTab();
  const { orders, ordersLoading, cancelOrder } = useShop();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const order = orders.find(o => o.id === route.params.orderId);
  const toOrders = () => navigation.dispatch(StackActions.popTo(Routes.Orders, { tab: 'shop' }));

  // Her dress orders still loading (just opened from a notification): their shape, not "not found".
  if (!order && ordersLoading) {
    return (
      <Screen header={<AppHeader title="Your order" />} tabBar={Routes.Shop} gutter>
        <ShimmerGroup label="Loading your order">
          <OrderDetailSkeleton />
        </ShimmerGroup>
      </Screen>
    );
  }

  if (!order) {
    return (
      <Screen header={<AppHeader title="Order not found" />} tabBar={Routes.Shop}>
        <EmptyState icon="bag" title="Order not found" message="We couldn’t find this order. It may belong to another account.">
          <PillButton title="My Orders" onPress={toOrders} />
        </EmptyState>
      </Screen>
    );
  }

  // What was bought; a piece opens its dress while it is still in the shop.
  const items = order.lines.map(l => ({
    product: { id: l.productId && findProduct(l.productId) ? l.productId : '', name: l.name, image: l.image },
    size: l.size,
    qty: l.qty,
    lineTotal: l.price * l.qty,
  }));
  const pieces = order.lines.reduce((sum, l) => sum + l.qty, 0);
  return (
    <Screen header={<AppHeader title={`#${order.id}`} subtitle={`Placed ${order.placedOn}`} onBack={toOrders} />} tabBar={Routes.Shop} contentStyle={styles.content}>
      <View style={styles.stack}>
        <FadeInUp>
          <Hero order={order} />
        </FadeInUp>
        <FadeInUp index={1}>
          <SectionTitle title="Track order" />
          <Timeline order={order} />
        </FadeInUp>
        <FadeInUp index={2}>
          <SectionTitle title={`Items (${pieces})`} />
          <OrderLines items={items} showMrp onOpen={productId => navigation.navigate(Routes.Product, { productId })} />
        </FadeInUp>
        <FadeInUp index={3}>
          <SectionTitle title="Delivery address" />
          <BrandCard style={styles.address}>
            <View style={styles.pin}>
              <Icon name="mapPin" size={20} color={brand.magenta} strokeWidth={1.9} />
            </View>
            <AppText size={14} lineHeight={20} color={brand.text} style={styles.flex}>
              {order.address}
            </AppText>
          </BrandCard>
        </FadeInUp>
        <FadeInUp index={4} style={styles.bill}>
          <PriceDetails mrpTotal={order.mrpTotal} total={order.total} count={pieces} title="Payment summary" totalLabel={`Paid · ${order.paidWith}`} />
          <SavingsBanner savings={order.mrpTotal - order.total} past />
        </FadeInUp>
        {order.canCancel ? (
          <PillButton title="Cancel order" variant="outline" icon={null} onPress={() => setConfirmCancel(true)} />
        ) : null}
        <FadeInUp index={5} style={styles.actions}>
          <PillButton title="My Orders" variant="outline" icon={null} onPress={toOrders} style={styles.flex} />
          <PillButton title="Continue Shopping" paddingHorizontal={10} onPress={() => goToTab(Routes.Shop)} style={styles.wide} />
        </FadeInUp>
      </View>
      <ConfirmSheet
        visible={confirmCancel}
        icon="bag"
        title="Cancel this order?"
        message={`The boutique hasn’t packed it yet. Your ${rs(order.total)} is refunded in full.`}
        cancelLabel="Keep order"
        confirmLabel="Yes, cancel"
        onCancel={() => setConfirmCancel(false)}
        onConfirm={() => {
          setConfirmCancel(false);
          cancelOrder(order.id).catch(() => undefined);
        }}
      />
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  content: { paddingTop: s(8), paddingHorizontal: s(brand.gutter), paddingBottom: s(28) },
  stack: { gap: s(22) },
  flex: { flex: 1 },
  wide: { flex: 1.5 },
  hero: { alignItems: 'center', borderRadius: s(18), borderWidth: 1, borderColor: brand.cardBorder, paddingTop: s(22), paddingHorizontal: s(16), paddingBottom: s(18) },
  check: { width: s(68), height: s(68), borderRadius: s(34), alignItems: 'center', justifyContent: 'center' },
  heroTitle: { marginTop: s(14), marginBottom: s(4) },
  heroPaid: { marginTop: s(6) },
  heroPill: { flexDirection: 'row', alignItems: 'center', gap: s(6), marginTop: s(12), paddingVertical: s(6), paddingHorizontal: s(12), borderRadius: 999, backgroundColor: colors.surface },
  timeline: { paddingVertical: s(14), paddingHorizontal: s(16) },
  step: { flexDirection: 'row', gap: s(12) },
  rail: { width: s(24), alignItems: 'center' },
  dot: { width: s(24), height: s(24), borderRadius: s(12), borderWidth: 2, borderColor: brand.stepIdle, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  dotDone: { borderColor: brand.plum, backgroundColor: brand.plum },
  line: { flex: 1, width: 2, minHeight: s(22), backgroundColor: brand.stepLine },
  lineDone: { backgroundColor: brand.plum },
  stepText: { flex: 1, paddingTop: s(2) },
  stepGap: { paddingBottom: s(14) },
  caption: { marginTop: s(2) },
  address: { flexDirection: 'row', gap: s(12), paddingVertical: s(12), paddingHorizontal: s(14) },
  pin: { width: s(40), height: s(40), borderRadius: s(12), backgroundColor: brand.chipTile, alignItems: 'center', justifyContent: 'center' },
  bill: { gap: s(12) },
  actions: { flexDirection: 'row', gap: s(10) },
}));
