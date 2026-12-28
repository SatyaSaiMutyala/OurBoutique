import { Button, IconButton, InfoBanner, Section } from '../../components/common';
import { GradientHeader, Screen, StickyFooter } from '../../components/layout';
import { useSnackbar } from '../../components/feedback';
import { KeyValueRow, OrderStatusStepper, withOrder } from '../../components/orders';
import { useOrders } from '../../store';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { ADVANCE_PCT } from '../../contract';
import { ORDER_STEPS, STAGE_LABELS, advanceOf, balanceOf, formatINR, orderStepIndex } from '../../utils';
import { partnerSupportPhone } from '../../data/store';
import type { VendorOrder } from '../../types/models';
import { useTripActions } from '../../services/trip/useTripActions';
import { AddressCard, CustomerCard, ItemsCard, TripCard } from './components';

/** Header status line for each stage ("Accepted · home visit today 4:00 PM"). */
function statusLine(o: VendorOrder): string {
  switch (o.stage) {
    case 'request':
      return o.respondMins !== undefined ? `New request · respond in ${o.respondMins} min` : 'New request';
    case 'accepted':
      return o.visit.isToday ? `Accepted · home visit today ${o.visit.time}` : `Accepted · home visit ${o.visit.date}, ${o.visit.time}`;
    case 'awaitingPayment':
      return 'Waiting for the advance';
    case 'fabricCollected':
    case 'cutting':
    case 'stitching':
    case 'qualityCheck':
      return `${STAGE_LABELS[o.stage]} · due ${o.dueDate}`;
    case 'ready':
      return `Ready · delivery ${o.deliverAt ?? o.dueDate}`;
    case 'outForDelivery':
      return o.balance?.method === 'cash' ? 'Out for delivery · cash balance' : 'Out for delivery · waiting for balance & confirmation';
    case 'delivered':
      return o.deliveredAt ? `Delivered · ${o.deliveredAt}` : 'Delivered';
    case 'rejected':
      return 'Request rejected';
    case 'cancelled':
      return 'Cancelled by customer · nothing was charged';
  }
}

/** Order details (design 10): stepper, customer contact, address, items and a stage-driven CTA. */
function OrderDetailsContent({ navigation, order }: RootStackScreenProps<'OrderDetails'> & { order: VendorOrder }) {
  const { showSnackbar } = useSnackbar();
  const { remindPayment } = useOrders();
  const orderId = order.id;
  const firstName = order.customer.firstName;
  const stepIndex = order.stage === 'delivered' ? ORDER_STEPS.length : orderStepIndex(order.stage);
  const { startTrip, busy: tripBusy } = useTripActions();
  const openTrip = () => navigation.navigate(Routes.Trip, { orderId });
  const startAndOpen = async () => {
    if (await startTrip(orderId)) openTrip();
  };

  const cta = (() => {
    switch (order.stage) {
      case 'request':
        return <Button title="View request" onPress={() => navigation.navigate(Routes.IncomingOrder, { orderId })} />;
      case 'accepted':
        return <Button title="Start Home Visit" onPress={() => navigation.navigate(Routes.VerifyVisitCode, { orderId })} />;
      case 'awaitingPayment':
        return (
          <Button
            title={`Remind ${firstName}`}
            variant="outline"
            iconLeft="bell"
            onPress={() => remindPayment(orderId)}
          />
        );
      case 'fabricCollected':
      case 'cutting':
      case 'stitching':
      case 'qualityCheck':
        return <Button title="Update Stage" onPress={() => navigation.navigate(Routes.UpdateStage, { orderId })} />;
      case 'ready':
        return <Button title="Go to Handover" onPress={() => navigation.navigate(Routes.DeliveryHandover, { orderId })} />;
      case 'outForDelivery':
        return (
          <Button
            title={`Waiting for ${firstName} to confirm`}
            variant="outline"
            onPress={() => navigation.navigate(Routes.DeliveryHandover, { orderId })}
          />
        );
      case 'delivered':
        return <Button title="View summary" onPress={() => navigation.navigate(Routes.OrderDelivered, { orderId })} />;
      case 'rejected':
      case 'cancelled':
        return null;
    }
  })();

  return (
    <Screen
      header={
        <GradientHeader
          title={`#${order.id}`}
          subtitle={statusLine(order)}
          right={
            <IconButton
              icon="moreHorizontal"
              accessibilityLabel="More"
              onPress={() =>
                showSnackbar({ message: `Help with #${orderId}? Call partner support ${partnerSupportPhone()} (24×7)`, type: 'info' })
              }
            />
          }
        >
          {orderStepIndex(order.stage) >= 0 ? (
            <OrderStatusStepper steps={ORDER_STEPS} currentIndex={stepIndex} />
          ) : null}
        </GradientHeader>
      }
      footer={cta ? <StickyFooter>{cta}</StickyFooter> : undefined}
    >
      {order.stage === 'awaitingPayment' ? (
        <InfoBanner
          tone="amber"
          icon="wallet"
          message={`Waiting for ${firstName} to pay the ${ADVANCE_PCT}% advance ${formatINR(advanceOf(order))} · rest ${formatINR(balanceOf(order))} at delivery`}
        />
      ) : null}
      <CustomerCard order={order} />
      <TripCard order={order} busy={tripBusy} onStart={startAndOpen} onOpen={openTrip} />
      <AddressCard
        address={order.address}
        onCopy={() => showSnackbar({ message: 'Address copy comes with the live app · tap Navigate to open it in Maps', type: 'info' })}
      />
      <ItemsCard order={order} />
      {order.fabric ? (
        <Section title="Fabric collected" animateIndex={3}>
          <KeyValueRow label="Fabric type" value={order.fabric.type} />
          <KeyValueRow label="Colour" value={order.fabric.colour} />
          <KeyValueRow label="Quantity" value={order.fabric.quantity} />
          <KeyValueRow label="Lining" value={order.fabric.lining} />
          {order.paidAt ? <KeyValueRow label={`Advance ${formatINR(advanceOf(order))} paid${order.paidVia ? ` · ${order.paidVia}` : ''}`} value={order.paidAt} valueColor="success" /> : null}
          {order.balance?.paidAt ? (
            <KeyValueRow
              label={`Balance ${formatINR(balanceOf(order))} ${order.balance.method === 'cash' ? 'in cash' : 'paid online'}`}
              value={order.balance.paidAt}
              valueColor="success"
            />
          ) : order.paidAt ? (
            <KeyValueRow label="Balance at delivery" value={formatINR(balanceOf(order))} />
          ) : null}
        </Section>
      ) : null}
    </Screen>
  );
}

/** Waits for the order (the boutique's list loads after login) before showing it. */
export default withOrder(OrderDetailsContent);
