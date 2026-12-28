import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { StackActions } from '@react-navigation/native';
import { FadeInUp } from '../../components/animations';
import { PillButton } from '../../components/brand';
import { IconButton, InfoBanner, Section } from '../../components/common';
import { ConfirmSheet, useSnackbar } from '../../components/feedback';
import { LiveTrip } from '../../components/trip';
import { AppHeader, Screen, StickyFooter } from '../../components/layout';
import { KeyValueRow, OrderStatusStepper, OrderTimeline, RescheduleSheet, StatusHero, TailorCard, VisitCodeCard, withOrder } from '../../components/orders';
import { canCustomerCancel, hasMeasurements, type CustomerStage } from '../../contract';
import { measuredAtVisitNote } from '../../data/booking';
import { deliveryAgentPhone, orderFabric, orderJourney } from '../../data/tracking';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import type { Order } from '../../types/models';
import { useOrders } from '../../store';
import { brand, createStyles } from '../../theme';
import { openLink, orderChatUrl } from '../../utils/contact';
import { formatINR } from '../../utils/format';
import { canReschedule, ORDER_STEPS, orderSplit, orderStage, orderTotal, paymentDue, stageIndex } from '../../utils/orders';
import { FabricSummary } from './components/FabricSummary';
import { OrderMeasurements } from './components/OrderMeasurements';
import { statusHero } from './statusHero';

/** Track order — stage-aware status card with progress, tailor, visit code, measurements, fabric, journey, cancel / pay CTA. */
function TrackOrderContent({ navigation, order }: RootStackScreenProps<'TrackOrder'> & { order: Order }) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { cancelOrder } = useOrders();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [rescheduling, setRescheduling] = useState(false);
  const stage = orderStage(order);
  const amount = formatINR(orderTotal(order));
  const due = paymentDue(order);
  const { advance } = orderSplit(order);
  const step = stageIndex(stage);

  const call = (phone: string, who: string) => openLink(`tel:${phone}`, () => showSnackbar({ message: `Could not call ${who}`, type: 'error' }));

  const cancelBooking = async () => {
    setConfirmCancel(false);
    // The server's reason shows when it can't be cancelled (the tailor has measured).
    if (!(await cancelOrder(order.id))) return;
    showSnackbar({ message: `Booking #${order.id} cancelled · nothing was charged`, type: 'success' });
  };

  const cta = (title: string, onPress: () => void, icon?: 'star') => <PillButton title={title} fullWidth size="lg" icon={icon} onPress={onPress} />;

  const beforeVisit = (
    <View style={styles.row}>
      {canCustomerCancel(order.status) ? (
        <PillButton title="Cancel booking" variant="outline" icon={null} size="lg" paddingHorizontal={8} fontSize={16} onPress={() => setConfirmCancel(true)} style={styles.half} />
      ) : null}
      {canReschedule(order) ? (
        <PillButton title="Reschedule visit" icon={null} size="lg" paddingHorizontal={8} fontSize={16} onPress={() => setRescheduling(true)} style={styles.half} />
      ) : null}
    </View>
  );

  const footerAction: Record<CustomerStage, ReactNode> = {
    requested: beforeVisit,
    visitScheduled: beforeVisit,
    paymentDue: cta(`Pay ${formatINR(advance)} advance`, () => navigation.navigate(Routes.Payment, { orderId: order.id })),
    stitching: null,
    outForDelivery: due
      ? cta(`Pay ${formatINR(due.amount)} balance`, () => navigation.navigate(Routes.Payment, { orderId: order.id }))
      : cta('I’ve received it · Confirm', () => navigation.navigate(Routes.ConfirmDelivery, { orderId: order.id })),
    delivered: order.rated ? null : cta('Rate your order', () => navigation.navigate(Routes.DeliveredRate, { orderId: order.id }), 'star'),
    cancelled: cta('Book again', () => navigation.navigate(Routes.BoutiqueDetail, { boutiqueId: order.boutiqueId, tab: 'Services' })),
  };
  const action = footerAction[stage];
  const bill = {
    label: order.balance?.paidOn ? 'Paid' : order.paidOn ? 'Advance paid' : stage === 'paymentDue' ? 'Final bill' : stage === 'cancelled' ? 'Charged' : 'Estimate',
    value: stage === 'cancelled' ? 'Nothing' : order.paidOn && !order.balance?.paidOn ? `${formatINR(advance)} of ${amount}` : amount,
  };

  return (
    <Screen
      gutter
      contentStyle={styles.content}
      header={
        <AppHeader
          title={`Order #${order.id}`}
          subtitle={`${order.item} · ${order.boutique}`}
          onBack={() => navigation.dispatch(StackActions.popTo(Routes.Orders))}
          right={
            <IconButton icon="helpCircle" variant="tint" color={brand.plum} onPress={() => navigation.navigate(Routes.Help, { orderId: order.id })} accessibilityLabel="Help" />
          }
        />
      }
      footer={
        action ? (
          <StickyFooter caption={due ? (due.kind === 'advance' ? 'Final bill' : 'Balance due') : undefined} value={due ? (due.kind === 'advance' ? amount : formatINR(due.amount)) : undefined}>
            {action}
          </StickyFooter>
        ) : undefined
      }
    >
      <FadeInUp>
        <StatusHero
          {...statusHero(order, stage)}
          right={
            stage === 'outForDelivery' ? (
              <IconButton
                icon="phone"
                variant="white"
                size={42}
                iconSize={19}
                color={brand.plum}
                onPress={() => call(deliveryAgentPhone, order.deliveryAgent ?? 'the delivery partner')}
                accessibilityLabel={`Call ${order.deliveryAgent ?? 'delivery partner'}`}
              />
            ) : undefined
          }
        >
          {stage === 'cancelled' ? null : <OrderStatusStepper steps={[...ORDER_STEPS]} currentIndex={step} />}
        </StatusHero>
      </FadeInUp>

      {order.trip && !order.trip.endedAt ? (
        <FadeInUp index={1} style={styles.gap}>
          <LiveTrip orderId={order.id} boutique={order.boutique} trip={order.trip} pin={order.pin ?? null} />
        </FadeInUp>
      ) : null}

      {stage === 'visitScheduled' && (
        <FadeInUp index={1} style={styles.gap}>
          <VisitCodeCard
            code={order.visit.code}
            onCopy={() => showSnackbar({ message: `Visit code ${order.visit.code} — share it only with your tailor at the door`, type: 'info' })}
          />
        </FadeInUp>
      )}

      {stage !== 'cancelled' && (
        <FadeInUp index={2} style={styles.gap}>
          <TailorCard
            name={order.tailor.name}
            role="Your tailor"
            rating={order.tailor.rating}
            avatar={order.tailor.avatar}
            onChat={() => openLink(orderChatUrl(order), () => showSnackbar({ message: 'Could not open WhatsApp', type: 'error' }))}
            onCall={stage === 'delivered' ? undefined : () => call(order.tailor.phone, order.tailor.name)}
          />
        </FadeInUp>
      )}

      {hasMeasurements(order.status) && order.measurements ? (
        <OrderMeasurements measurements={order.measurements} animateIndex={3} onOpenProfile={() => navigation.navigate(Routes.MyMeasurements)} />
      ) : stage === 'requested' || stage === 'visitScheduled' ? (
        <FadeInUp index={3} style={styles.gap}>
          <InfoBanner tone="lavender" icon="ruler" lead={measuredAtVisitNote} message=" — nothing to measure yourself." />
        </FadeInUp>
      ) : null}

      {step >= 1 && stage !== 'cancelled' && (
        <Section
          variant="order"
          title="Your fabric"
          actionLabel="Details"
          onActionPress={() => showSnackbar({ message: 'Fabric verified at the home visit', type: 'info' })}
          animateIndex={4}
        >
          <FabricSummary photos={orderFabric.photos} lines={orderFabric.lines} verifiedLabel={orderFabric.verifiedLabel} />
        </Section>
      )}

      <Section variant="order" title="Order details" animateIndex={5}>
        <KeyValueRow label="Items" value={order.item} size={13.5} />
        {order.design ? <KeyValueRow label="Design" value={order.design} size={13.5} /> : null}
        {order.instructions ? <KeyValueRow label="Notes for tailor" value={order.instructions} size={13.5} /> : null}
        <KeyValueRow label="Home visit" value={`${order.visit.date} · ${order.visit.time}`} size={13.5} />
        <KeyValueRow label="Visit address" value={order.visit.address} size={13.5} />
        {order.coupon ? <KeyValueRow label="Coupon" value={order.coupon} valueColor="success" size={13.5} /> : null}
        <KeyValueRow label={bill.label} value={order.paidOn && order.paidWith ? `${bill.value} · ${order.paidWith}` : bill.value} size={13.5} />
      </Section>

      <Section variant="order" title="Order journey" animateIndex={6}>
        <OrderTimeline events={orderJourney(order)} />
      </Section>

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
      {rescheduling ? <RescheduleSheet order={order} open onClose={() => setRescheduling(false)} /> : null}
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  content: { paddingTop: s(14) },
  gap: { marginTop: s(14) },
  row: { flexDirection: 'row', gap: s(10) },
  half: { flex: 1 },
}));

/** Waits for the order (her list loads after login) before showing it. */
export default withOrder(TrackOrderContent);
