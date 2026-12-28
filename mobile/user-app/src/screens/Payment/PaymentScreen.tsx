import { useState } from 'react';
import { View } from 'react-native';
import { FadeInUp } from '../../components/animations';
import { PillButton } from '../../components/brand';
import { AppText, InfoBanner } from '../../components/common';
import { useSnackbar } from '../../components/feedback';
import { AppHeader, Screen, StickyFooter } from '../../components/layout';
import { BillDetails, OrderNotice, PayButton, PaymentAmountCard, PaymentMethodOption, withOrder } from '../../components/orders';
import { ADVANCE_PCT, PLATFORM_SETTINGS } from '../../contract';
import { billLines, paymentMethods } from '../../data/payments';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { useOrders } from '../../store';
import { brand, createStyles } from '../../theme';
import type { Order } from '../../types/models';
import { formatINR } from '../../utils/format';
import { orderStage, orderStatusLabel, paymentDue } from '../../utils/orders';

function nothingToPayReason(order: Order): string {
  switch (orderStage(order)) {
    case 'requested':
    case 'visitScheduled':
      return `You’ll pay a ${ADVANCE_PCT}% advance in the app once your tailor has taken measurements.`;
    case 'cancelled':
      return 'This booking was cancelled — nothing was charged.';
    case 'stitching':
      return 'Your advance is paid. The balance is due when your order is out for delivery.';
    case 'outForDelivery':
      return order.balance?.method === 'cash'
        ? 'You chose to pay the balance in cash — hand it to the delivery partner.'
        : 'Your balance is paid — confirm delivery once you receive your order.';
    default:
      return 'This order is paid in full.';
  }
}

/** Pay the 40% advance after measurements, or the balance at delivery (booking itself is free). */
function PaymentContent({ navigation, order }: RootStackScreenProps<'Payment'> & { order: Order }) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { payForOrder, payBalance } = useOrders();
  const [methodId, setMethodId] = useState(paymentMethods[0].id);
  // Decided when the screen opens, so it doesn't flip to the notice while leaving after a payment.
  const [due] = useState(() => paymentDue(order));
  // One payment at a time (the server answers in a moment).
  const [paying, setPaying] = useState(false);
  const method = paymentMethods.find(m => m.id === methodId) ?? paymentMethods[0];
  const isBalance = due?.kind === 'balance';
  const screenTitle = isBalance ? 'Pay balance' : 'Pay advance';

  const toTracking = () =>
    navigation.reset({ index: 1, routes: [{ name: Routes.MainTabs }, { name: Routes.TrackOrder, params: { orderId: order.id } }] });

  if (!due) {
    return (
      <OrderNotice
        screenTitle="Payment"
        icon="wallet"
        title="Nothing to pay right now"
        message={`Order #${order.id} · ${orderStatusLabel(order, formatINR)}.\n${nothingToPayReason(order)}`}
        actionLabel="Track this order"
        onAction={toTracking}
      />
    );
  }

  const amount = formatINR(due.amount);

  const send = async (call: () => Promise<boolean>) => {
    if (paying) return false;
    setPaying(true);
    const ok = await call();
    setPaying(false);
    return ok;
  };

  const pay = async () => {
    // Test payments until Razorpay (Phase 5); the server's reason shows when nothing is due.
    const ok = await send(() => (isBalance ? payBalance(order.id, 'online', method.label) : payForOrder(order.id, method.label)));
    if (!ok) return;
    toTracking();
    showSnackbar({
      message: isBalance ? `${amount} balance paid · confirm delivery once you receive it` : `${amount} advance paid · stitching has started`,
      type: 'success',
    });
  };

  const payCash = async () => {
    if (!(await send(() => payBalance(order.id, 'cash')))) return;
    toTracking();
    showSnackbar({ message: `Pay ${amount} in cash to the delivery partner`, type: 'info' });
  };

  return (
    <Screen
      gutter
      contentStyle={styles.content}
      header={<AppHeader title={screenTitle} subtitle={`Order #${order.id} · ${order.item}`} />}
      footer={
        <StickyFooter>
          <PayButton title={paying ? 'Processing…' : `Pay ${amount} with ${method.shortName}`} onPress={pay} />
          {isBalance && PLATFORM_SETTINGS.cashOnDelivery ? (
            <PillButton title={`Pay ${amount} in cash instead`} variant="outline" fullWidth icon={null} onPress={payCash} style={styles.cash} />
          ) : null}
        </StickyFooter>
      }
    >
      <FadeInUp>
        <PaymentAmountCard
          avatar={order.boutiqueImage}
          payee={order.boutique}
          amount={amount}
          note={isBalance ? `Balance of the final bill · Order #${order.id}` : `${ADVANCE_PCT}% advance · Order #${order.id}`}
        />
      </FadeInUp>
      <FadeInUp index={1} style={styles.gap}>
        <InfoBanner
          tone="success"
          icon={isBalance ? 'truck' : 'ruler'}
          message={
            isBalance
              ? `Your order is on its way with ${order.deliveryAgent ?? 'our delivery partner'}. Pay the balance now${PLATFORM_SETTINGS.cashOnDelivery ? ', or in cash at the door' : ''}.`
              : `${order.measurements?.takenBy ?? order.tailor.name} took your measurements on ${order.measurements?.takenOn ?? order.visit.date}. Pay the ${ADVANCE_PCT}% advance to start stitching — the rest is due at delivery.`
          }
        />
      </FadeInUp>
      <FadeInUp index={2} style={styles.gap}>
        <BillDetails lines={billLines(order)} />
      </FadeInUp>
      <FadeInUp index={3} style={styles.methods}>
        <AppText family="serif" size={19} weight="bold" color={brand.heading} accessibilityRole="header">
          Pay using
        </AppText>
        <View accessibilityRole="radiogroup" style={styles.options}>
          {paymentMethods.map(m => (
            <PaymentMethodOption
              key={m.id}
              label={m.label}
              subtitle={m.subtitle}
              glyph={m.glyph}
              tint={m.tint}
              glyphColor={m.glyphColor}
              selected={m.id === method.id}
              onPress={() => setMethodId(m.id)}
            />
          ))}
        </View>
      </FadeInUp>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  content: { paddingTop: s(14) },
  gap: { marginTop: s(14) },
  methods: { marginTop: s(18), gap: s(10) },
  options: { gap: s(10) },
  cash: { marginTop: s(8) },
}));

/** Waits for the order (her list loads after login) before showing it. */
export default withOrder(PaymentContent);
