import { useCallback, useState, type ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Icon } from '../../../components/common';
import { useSnackbar } from '../../../components/feedback';
import { paths } from '../../../constants/routes';
import { canCustomerCancel, hasMeasurements, type CustomerStage } from '../../../contract';
import { findBoutique } from '../../../data/boutiques';
import { useOrders } from '../../../store';
import type { Order } from '../../../types/models';
import { formatINR } from '../../../utils/format';
import { customerStage, orderTotal } from '../../../utils/orders';
import { AppButton, AppHeader, AppScreen, AppText, IconButton, StickyFooter } from '../../components';
import { app } from '../../theme';
import { ConfirmSheet } from './components/ConfirmSheet';
import { FabricSummary } from './components/FabricSummary';
import { InfoBanner } from './components/InfoBanner';
import { MeasurementsSummary } from './components/MeasurementsSummary';
import { OrderNotice } from './components/OrderNotice';
import { OrderStatusStepper } from './components/OrderStatusStepper';
import { OrderTimeline } from './components/OrderTimeline';
import { Section } from './components/Section';
import { TailorCard } from './components/TailorCard';
import { VisitCodeCard } from './components/VisitCodeCard';
import { boutiqueName, ORDER_STEPS, orderJourney, statusBanner, stepIndex } from './journey';
import { fadeUp } from './tokens';

const telHref = (phone: string) => `tel:${phone.startsWith('+') ? phone : `+91${phone}`}`;

function TrackOrderView({ order }: { order: Order }) {
  const { showError, showInfo, showSuccess } = useSnackbar();
  const { cancelOrder } = useOrders();
  const navigate = useNavigate();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const stage = customerStage(order);
  const amount = formatINR(orderTotal(order));
  const step = stepIndex(stage);
  const cancellable = canCustomerCancel(order.status);
  const boutique = findBoutique(order.boutiqueId);
  const banner = statusBanner(order, stage, amount);
  const agentName = order.deliveryAgent?.name ?? 'delivery partner';

  const closeSheet = useCallback(() => setConfirmCancel(false), []);

  const cancelBooking = () => {
    setConfirmCancel(false);
    if (!cancelOrder(order.id)) {
      showError('This booking can no longer be cancelled');
      return;
    }
    showSuccess(`Booking #${order.id} cancelled · nothing was charged`);
  };

  const copyCode = () => {
    const done = () => showSuccess('Visit code copied');
    try {
      const write = navigator.clipboard?.writeText(order.visit.code);
      if (write) write.then(done, () => showError('Could not copy the visit code'));
      else done();
    } catch {
      showError('Could not copy the visit code');
    }
  };

  const cancelButton = (
    <AppButton variant="outline" shine={false} onClick={() => setConfirmCancel(true)}>
      Cancel booking
    </AppButton>
  );

  const footerAction: Record<CustomerStage, ReactNode> = {
    requested: cancellable ? cancelButton : null,
    visitScheduled: (
      <div style={{ display: 'flex', gap: 10 }}>
        {cancellable ? <div style={{ flex: 1, minWidth: 0 }}>{cancelButton}</div> : null}
        <div style={{ flex: 1, minWidth: 0 }}>
          <AppButton variant="outline" onClick={() => showInfo('Rescheduling is coming soon')}>
            Reschedule visit
          </AppButton>
        </div>
      </div>
    ),
    paymentDue: <AppButton to={paths.pay(order.id)}>{`Pay ${amount}`}</AppButton>,
    stitching: null,
    outForDelivery: <AppButton to={paths.delivered(order.id)}>I’ve received it → Confirm</AppButton>,
    delivered: order.rating ? null : <AppButton to={paths.delivered(order.id)}>Rate your order</AppButton>,
    cancelled: <AppButton to={paths.boutique(order.boutiqueId)}>Book again</AppButton>,
  };
  const action = footerAction[stage];

  return (
    <AppScreen
      padding="0 0 16px"
      header={
        <AppHeader
          title={`#${order.id}`}
          subtitle={`${order.item} · ${boutiqueName(order)}`}
          backTo={paths.account('orders')}
          right={<IconButton icon="helpCircle" label="Help" to={paths.account('help')} />}
        >
          {stage === 'cancelled' ? null : <OrderStatusStepper steps={ORDER_STEPS} currentIndex={step} />}
        </AppHeader>
      }
      footer={
        action ? (
          <StickyFooter caption={stage === 'paymentDue' ? 'Final bill' : undefined} value={stage === 'paymentDue' ? amount : undefined}>
            {action}
          </StickyFooter>
        ) : undefined
      }
    >
      <div className={fadeUp(0)}>
        <InfoBanner
          {...banner}
          right={
            stage === 'outForDelivery' && order.deliveryAgent ? (
              <IconButton
                icon="phone"
                variant="white"
                size={40}
                iconSize={18}
                color="warning"
                href={telHref(order.deliveryAgent.phone)}
                label={`Call ${agentName}`}
              />
            ) : undefined
          }
        />
      </div>

      {stage === 'visitScheduled' && (
        <div className={fadeUp(1)} style={{ marginTop: 8 }}>
          <VisitCodeCard code={order.visit.code} onCopy={copyCode} />
        </div>
      )}

      {stage !== 'cancelled' && (
        <div className={fadeUp(1)} style={{ marginTop: 8 }}>
          <TailorCard
            name={order.tailor.name}
            subtitle={`Your tailor${boutique ? ` · ${boutique.rating}★` : ''}`}
            avatar={order.tailor.avatar}
            onChat={() => showInfo(`Chat with ${order.tailor.name} is coming soon`)}
          />
        </div>
      )}

      <Section title="Order journey">
        <OrderTimeline events={orderJourney(order)} />
      </Section>

      {hasMeasurements(order.status) && order.measurements ? (
        <Section title="Your measurements" actionLabel="My measurements" onActionPress={() => navigate(paths.account('measurements'))}>
          <MeasurementsSummary measurements={order.measurements} />
        </Section>
      ) : stage === 'requested' || stage === 'visitScheduled' ? (
        <Section>
          <div role="note" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Icon name="ruler" size={20} color={app.colors.primary} strokeWidth={1.8} />
            <AppText size={13.5} color="textBody">
              <b>Your tailor takes measurements at the home visit</b> — nothing to measure yourself.
            </AppText>
          </div>
        </Section>
      ) : null}

      {step >= 1 && stage !== 'cancelled' && order.fabric && (
        <Section title="Your fabric" actionLabel="Details" onActionPress={() => showInfo('Fabric verified at the home visit')}>
          <FabricSummary
            photos={order.fabric.photos}
            lines={[`${order.fabric.type} · ${order.fabric.colour}`, order.fabric.quantity]}
            verifiedLabel="✓ Verified by you"
          />
        </Section>
      )}

      <ConfirmSheet
        open={confirmCancel}
        icon="calendar"
        title="Cancel booking?"
        message={`${boutiqueName(order)} will be told you no longer need the home visit. Nothing has been charged.`}
        cancelLabel="Keep booking"
        confirmLabel="Yes, cancel"
        onCancel={closeSheet}
        onConfirm={cancelBooking}
      />
    </AppScreen>
  );
}

/** Track order (app TrackOrderScreen) — stage-aware banner, stepper, journey, tailor, visit code, cancel / pay CTA. */
export function TrackOrderScreen() {
  const { orderId } = useParams();
  const { getOrder } = useOrders();
  const order = getOrder(orderId);

  if (!order) {
    return (
      <OrderNotice screenTitle="Track order" icon="search" title="Order not found" action={{ label: 'Go to my orders', to: paths.account('orders') }}>
        We couldn’t find order {orderId ? <b>#{orderId}</b> : 'this order'}. It may belong to another account — check your orders list.
      </OrderNotice>
    );
  }

  return <TrackOrderView order={order} />;
}
