import { useCallback, useState, type ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Icon } from '../../../components/common';
import { useSnackbar } from '../../../components/feedback';
import { paths } from '../../../constants/routes';
import { canCustomerCancel, hasMeasurements, type CustomerStage } from '../../../contract';
import { findBoutique } from '../../../data/boutiques';
import { RescheduleVisitDialog } from '../../../features/orders/components/RescheduleVisitDialog';
import { canReschedule, useOrders } from '../../../store';
import type { Order } from '../../../types/models';
import { openInNewTab, orderChatHref, telHref } from '../../../utils/contact';
import { formatINR } from '../../../utils/format';
import { customerStage, orderSplit, orderTotal } from '../../../utils/orders';
import { AppHeader, AppScreen, AppText, IconButton, StickyFooter } from '../../components';
import { PillButton } from '../../components/brand';
import { app } from '../../theme';
import { KeyValueRow } from '../BookingConfirmedScreen/components/KeyValueRow';
import { ConfirmSheet } from './components/ConfirmSheet';
import { FabricSummary } from './components/FabricSummary';
import { MeasurementsSummary } from './components/MeasurementsSummary';
import { OrderNotice } from './components/OrderNotice';
import { OrderStatusStepper } from './components/OrderStatusStepper';
import { OrderTimeline } from './components/OrderTimeline';
import { Section } from './components/Section';
import { StatusHero } from './components/StatusHero';
import { LiveTripMap } from '../../../features/trips/LiveTripMap';
import { TailorCard } from './components/TailorCard';
import { VisitCodeCard } from './components/VisitCodeCard';
import { boutiqueName, ORDER_STEPS, orderJourney, statusHero, stepIndex } from './journey';
import { fadeUp, iconTile, ORDER_BODY_PADDING } from './ui';

function TrackOrderView({ order }: { order: Order }) {
  const { showError, showInfo, showSuccess } = useSnackbar();
  const { cancelOrder } = useOrders();
  const navigate = useNavigate();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [rescheduling, setRescheduling] = useState(false);
  const reschedulable = canReschedule(order);
  const stage = customerStage(order);
  const split = orderSplit(order);
  /** The advance (what is paid after measurements). */
  const amount = formatINR(split.advance);
  const total = formatINR(orderTotal(order));
  const step = stepIndex(stage);
  const cancellable = canCustomerCancel(order.status);
  const boutique = findBoutique(order.boutiqueId);
  const hero = statusHero(order, stage, amount);
  const agentName = order.deliveryAgent?.name ?? 'delivery partner';

  const closeSheet = useCallback(() => setConfirmCancel(false), []);

  const cancelBooking = async () => {
    setConfirmCancel(false);
    // A refusal shows the server's sentence.
    if (!(await cancelOrder(order.id))) return;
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
    <PillButton variant="outline" icon={null} fullWidth size="lg" onClick={() => setConfirmCancel(true)}>
      Cancel booking
    </PillButton>
  );

  const beforeVisit = (
    <div style={{ display: 'flex', gap: 10 }}>
      {cancellable ? <div style={{ flex: 1, minWidth: 0 }}>{cancelButton}</div> : null}
      {reschedulable ? (
        <div style={{ flex: 1, minWidth: 0 }}>
          <PillButton icon={null} fullWidth size="lg" onClick={() => setRescheduling(true)}>
            Reschedule visit
          </PillButton>
        </div>
      ) : null}
    </div>
  );

  const footerAction: Record<CustomerStage, ReactNode> = {
    requested: beforeVisit,
    visitScheduled: beforeVisit,
    paymentDue: (
      <PillButton to={paths.pay(order.id)} fullWidth size="lg">
        {`Pay ${amount}`}
      </PillButton>
    ),
    stitching: null,
    outForDelivery: (
      <PillButton to={paths.delivered(order.id)} fullWidth size="lg">
        {order.balance ? 'I’ve received it · Confirm' : `Pay ${formatINR(split.balance)} balance`}
      </PillButton>
    ),
    delivered: order.rating ? null : (
      <PillButton to={paths.delivered(order.id)} fullWidth size="lg" icon="star">
        Rate your order
      </PillButton>
    ),
    cancelled: (
      <PillButton to={paths.boutiqueServices(order.boutiqueId)} fullWidth size="lg">
        Book again
      </PillButton>
    ),
  };
  const action = footerAction[stage];

  return (
    <AppScreen
      padding={ORDER_BODY_PADDING}
      header={
        <AppHeader
          title={`Order #${order.id}`}
          subtitle={`${order.item} · ${boutiqueName(order)}`}
          backTo={paths.account('orders')}
          right={<IconButton icon="helpCircle" label="Help" variant="tint" color={app.brand.plum} size={38} iconSize={20} to={paths.account('help')} />}
        />
      }
      footer={
        action ? (
          <StickyFooter caption={stage === 'paymentDue' ? `Advance of ${total}` : undefined} value={stage === 'paymentDue' ? amount : undefined}>
            {action}
          </StickyFooter>
        ) : undefined
      }
    >
      <StatusHero
        {...hero}
        right={
          stage === 'outForDelivery' && order.deliveryAgent ? (
            <IconButton
              icon="phone"
              variant="white"
              size={42}
              iconSize={19}
              color={app.brand.plum}
              href={telHref(order.deliveryAgent.phone)}
              label={`Call ${agentName}`}
            />
          ) : undefined
        }
      >
        {stage === 'cancelled' ? null : <OrderStatusStepper steps={ORDER_STEPS} currentIndex={step} />}
      </StatusHero>

      {order.trip && !order.trip.endedAt && (
        <div className={fadeUp(1)} style={{ marginTop: 14 }}>
          <LiveTripMap orderId={order.id} boutique={boutique?.name ?? 'Your tailor'} trip={order.trip} pin={order.pin ?? null} height={260} />
        </div>
      )}

      {stage === 'visitScheduled' && (
        <div className={fadeUp(1)} style={{ marginTop: 14 }}>
          <VisitCodeCard code={order.visit.code} onCopy={copyCode} />
        </div>
      )}

      {stage !== 'cancelled' && (
        <div className={fadeUp(2)} style={{ marginTop: 14 }}>
          <TailorCard
            name={order.tailor.name}
            role="Your tailor"
            rating={boutique?.rating}
            avatar={order.tailor.avatar}
            phoneHref={stage === 'delivered' ? undefined : telHref(order.tailor.phone)}
            onChat={() => {
              openInNewTab(orderChatHref(order));
              showInfo(`Opening WhatsApp chat with ${order.tailor.name}`);
            }}
          />
        </div>
      )}

      {hasMeasurements(order.status) && order.measurements ? (
        <Section title="Your measurements" actionLabel="My measurements" onActionPress={() => navigate(paths.account('measurements'))} animateIndex={3}>
          <MeasurementsSummary measurements={order.measurements} />
        </Section>
      ) : stage === 'requested' || stage === 'visitScheduled' ? (
        <div
          role="note"
          className={fadeUp(3)}
          style={{
            marginTop: 14,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '12px 14px',
            borderRadius: 14,
            background: app.brand.promoLavender,
            border: `1px solid ${app.brand.cardBorder}`,
          }}
        >
          <span aria-hidden style={iconTile(36, app.colors.white)}>
            <Icon name="ruler" size={18} color={app.brand.plum} strokeWidth={1.9} />
          </span>
          <AppText size={13.5} lineHeight={19} color={app.brand.textMuted}>
            <b style={{ color: app.brand.text }}>Your tailor takes measurements at the home visit</b> — nothing to measure yourself.
          </AppText>
        </div>
      ) : null}

      {step >= 1 && stage !== 'cancelled' && order.fabric && (
        <Section title="Your fabric" actionLabel="Details" onActionPress={() => showInfo('Fabric verified at the home visit')} animateIndex={4}>
          <FabricSummary
            photos={order.fabric.photos}
            lines={[`${order.fabric.type} · ${order.fabric.colour}`, order.fabric.quantity]}
            verifiedLabel="Verified by you"
          />
        </Section>
      )}

      <Section title="Order details" animateIndex={5}>
        <KeyValueRow label="Items" value={order.people ? `${order.item} · ${order.people}` : order.item} size={13.5} />
        <KeyValueRow label="Design" value={order.design} size={13.5} />
        <KeyValueRow label="Home visit" value={`${order.visit.date} · ${order.visit.time}`} size={13.5} />
        <KeyValueRow label="Visit address" value={order.visit.address} size={13.5} />
        <KeyValueRow
          label={stage === 'cancelled' ? 'Charged' : order.paidOn || stage === 'paymentDue' ? 'Order total' : 'Estimate'}
          value={stage === 'cancelled' ? 'Nothing' : total}
          size={13.5}
        />
        {stage !== 'cancelled' && (order.paidOn || stage === 'paymentDue') ? (
          <>
            <KeyValueRow
              label={order.paidOn ? 'Advance paid' : 'Advance to pay'}
              value={`${amount}${order.paidWith ? ` · ${order.paidWith}` : ''}`}
              size={13.5}
            />
            <KeyValueRow
              label={order.balance?.paidOn ? 'Balance paid' : order.balance?.method === 'cash' ? 'Balance · cash' : 'Balance at delivery'}
              value={formatINR(split.balance)}
              size={13.5}
            />
          </>
        ) : null}
      </Section>

      <Section title="Order journey" animateIndex={6}>
        <OrderTimeline events={orderJourney(order)} />
      </Section>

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
      {rescheduling && <RescheduleVisitDialog order={order} open onClose={() => setRescheduling(false)} />}
    </AppScreen>
  );
}

/** Track order — stage-aware status card with progress, tailor, visit code, measurements, fabric, journey, cancel / pay CTA. */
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
