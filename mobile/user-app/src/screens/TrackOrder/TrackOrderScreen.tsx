import { useState, type ReactNode } from 'react';
import { Linking, View, type StyleProp, type ViewStyle } from 'react-native';
import { Button, IconButton, InfoBanner, Section, type InfoBannerProps } from '../../components/common';
import { FadeInUp } from '../../components/animations';
import { GradientHeader, Screen, StickyFooter } from '../../components/layout';
import { ConfirmSheet, useSnackbar } from '../../components/feedback';
import { KeyValueRow, OrderStatusStepper, OrderTimeline, TailorCard, VisitCodeCard } from '../../components/orders';
import { canCustomerCancel, hasMeasurements, type CustomerStage } from '../../contract';
import { measuredAtVisitNote } from '../../data/booking';
import { deliveryAgentPhone, orderFabric, orderJourney } from '../../data/tracking';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { useOrder, useOrders } from '../../store';
import { createStyles } from '../../theme';
import type { Order } from '../../types/models';
import { formatINR } from '../../utils/format';
import { ORDER_STEPS, orderStage, orderTotal, stageIndex, workProgress } from '../../utils/orders';
import { FabricSummary } from './components/FabricSummary';
import { OrderMeasurements } from './components/OrderMeasurements';

/** Stage-specific status strip at the top of the page. */
function statusBanner(order: Order, stage: CustomerStage, amount: string): Omit<InfoBannerProps, 'right'> {
  switch (stage) {
    case 'requested':
      return { tone: 'amber', icon: 'store', title: `Waiting for ${order.boutique} to accept`, message: 'Usually under 15 minutes · No payment yet.' };
    case 'visitScheduled':
      return {
        tone: 'amber',
        icon: 'home',
        title: `Tailor visit · ${order.visit.date}`,
        message: `${order.visit.time} · ${order.tailor.name} will take measurements & collect fabric. No payment yet.`,
      };
    case 'paymentDue':
      return {
        tone: 'amber',
        icon: 'ruler',
        title: 'Measurements done',
        message: `Pay ${amount} to start stitching`,
      };
    case 'stitching': {
      const work = workProgress(order);
      return {
        tone: 'amber',
        icon: 'scissors',
        title: 'Stitching in progress',
        message: `${work ? `${work.label} · ${work.progress}% · ` : ''}Paid ${amount} · ready ${order.readyBy ?? 'soon'}`,
      };
    }
    case 'outForDelivery':
      return {
        tone: 'amber',
        icon: 'truck',
        title: `Arriving in ~${order.deliveryEtaMins ?? 20} mins`,
        message: `${order.deliveryAgent ?? 'Our partner'} is on the way`,
        driving: true,
      };
    case 'delivered':
      return { tone: 'promo', icon: 'check', message: `Delivered on ${order.deliveredOn ?? ''} · Free alteration within 7 days` };
    case 'cancelled':
      return {
        tone: 'peach',
        icon: 'info',
        title: order.status === 'rejected' ? `${order.boutique} couldn’t take this booking` : 'Booking cancelled',
        message: 'Nothing was charged',
      };
  }
}

export default function TrackOrderScreen({ navigation, route }: RootStackScreenProps<'TrackOrder'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { cancelOrder } = useOrders();
  const order = useOrder(route.params?.orderId);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const stage = orderStage(order);
  const amount = formatINR(orderTotal(order));
  const step = stageIndex(stage);
  const cancellable = canCustomerCancel(order.status);

  const callAgent = () =>
    Linking.openURL(`tel:${deliveryAgentPhone}`).catch(() =>
      showSnackbar({ message: `Could not call ${order.deliveryAgent ?? 'the delivery partner'}`, type: 'error' }),
    );

  const cancelBooking = () => {
    setConfirmCancel(false);
    if (!cancelOrder(order.id)) {
      showSnackbar({ message: 'This booking can no longer be cancelled', type: 'error' });
      return;
    }
    showSnackbar({ message: `Booking #${order.id} cancelled · nothing was charged`, type: 'success' });
  };

  const cancelButton = (style?: StyleProp<ViewStyle>) => (
    <Button title="Cancel booking" variant="outline" shine={false} onPress={() => setConfirmCancel(true)} style={style} />
  );

  const footerAction: Record<CustomerStage, ReactNode> = {
    requested: cancelButton(),
    visitScheduled: (
      <View style={styles.row}>
        {cancellable ? cancelButton(styles.half) : null}
        <Button
          title="Reschedule visit"
          variant="outline"
          onPress={() => {
            showSnackbar({ message: `Call or WhatsApp us to move your visit with ${order.boutique}`, type: 'info' });
            navigation.navigate(Routes.Help, { orderId: order.id });
          }}
          style={styles.half}
        />
      </View>
    ),
    paymentDue: <Button title={`Pay ${amount}`} onPress={() => navigation.navigate(Routes.Payment, { orderId: order.id })} />,
    stitching: null,
    outForDelivery: (
      <Button title="I’ve received it → Confirm" onPress={() => navigation.navigate(Routes.ConfirmDelivery, { orderId: order.id })} />
    ),
    delivered: order.rated ? null : (
      <Button title="Rate your order" onPress={() => navigation.navigate(Routes.DeliveredRate, { orderId: order.id })} />
    ),
    cancelled: (
      <Button title="Book again" onPress={() => navigation.navigate(Routes.BoutiqueDetail, { boutiqueId: order.boutiqueId })} />
    ),
  };
  const action = footerAction[stage];

  return (
    <Screen
      header={
        <GradientHeader
          title={`#${order.id}`}
          subtitle={`${order.item} · ${order.boutique}`}
          right={
            <IconButton
              icon="helpCircle"
              onPress={() => navigation.navigate(Routes.Help, { orderId: order.id })}
              accessibilityLabel="Help"
            />
          }
        >
          {stage === 'cancelled' ? null : <OrderStatusStepper steps={[...ORDER_STEPS]} currentIndex={step} />}
        </GradientHeader>
      }
      footer={
        action ? (
          <StickyFooter caption={stage === 'paymentDue' ? 'Final bill' : undefined} value={stage === 'paymentDue' ? amount : undefined}>
            {action}
          </StickyFooter>
        ) : undefined
      }
    >
      <FadeInUp>
        <InfoBanner
          {...statusBanner(order, stage, amount)}
          right={
            stage === 'outForDelivery' ? (
              <IconButton icon="phone" variant="white" size={40} iconSize={18} color="warning" onPress={callAgent} accessibilityLabel={`Call ${order.deliveryAgent ?? 'delivery partner'}`} />
            ) : undefined
          }
        />
      </FadeInUp>

      {stage === 'visitScheduled' && (
        <FadeInUp index={1}>
          <View style={styles.gap}>
            <VisitCodeCard code={order.visit.code} onCopy={() => showSnackbar({ message: `Visit code ${order.visit.code} — share it only with your tailor at the door`, type: 'info' })} />
          </View>
        </FadeInUp>
      )}

      {stage !== 'cancelled' && (
        <FadeInUp index={1} style={styles.gap}>
          <TailorCard
            name={order.tailor.name}
            subtitle={`Your tailor · ${order.tailor.rating}★`}
            avatar={order.tailor.avatar}
            onChat={() => navigation.navigate(Routes.Help, { orderId: order.id })}
          />
        </FadeInUp>
      )}

      {stage !== 'cancelled' && !hasMeasurements(order.status) && (
        <FadeInUp index={2} style={styles.gap}>
          <InfoBanner tone="tip" icon="ruler" message={measuredAtVisitNote} />
        </FadeInUp>
      )}

      {hasMeasurements(order.status) && order.measurements && (
        <OrderMeasurements measurements={order.measurements} animateIndex={2} />
      )}

      <Section title="Booking details">
        <KeyValueRow label="Items" value={order.item} />
        {order.design ? <KeyValueRow label="Design" value={order.design} /> : null}
        {order.instructions ? <KeyValueRow label="Notes for tailor" value={order.instructions} /> : null}
        <KeyValueRow label="Home visit" value={`${order.visit.date} · ${order.visit.time}`} />
        <KeyValueRow label="Address" value={order.visit.address} />
        {order.coupon ? <KeyValueRow label="Coupon" value={order.coupon} valueColor="success" /> : null}
        <KeyValueRow label={order.paidOn ? 'Paid' : stage === 'paymentDue' ? 'Final bill' : 'Estimated bill'} value={amount} />
      </Section>

      <Section title="Order journey">
        <OrderTimeline events={orderJourney(order)} />
      </Section>

      {step >= 1 && stage !== 'cancelled' && (
        <Section
          title="Your fabric"
          actionLabel="Details"
          onActionPress={() => showSnackbar({ message: 'Fabric verified at the home visit', type: 'info' })}
        >
          <FabricSummary photos={orderFabric.photos} lines={orderFabric.lines} verifiedLabel={orderFabric.verifiedLabel} />
        </Section>
      )}

      <ConfirmSheet
        visible={confirmCancel}
        icon="calendar"
        title="Cancel booking?"
        message={`${order.boutique} will be told you no longer need the home visit. Nothing has been charged.`}
        cancelLabel="Keep booking"
        confirmLabel="Yes, cancel"
        onCancel={() => setConfirmCancel(false)}
        onConfirm={cancelBooking}
      />
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  gap: { marginTop: s(8) },
  row: { flexDirection: 'row', gap: s(10) },
  half: { flex: 1 },
}));
