import { useState } from 'react';
import { Box } from '@mui/material';
import { Button } from '../../components/common';
import { useParams } from 'react-router-dom';
import { Breadcrumbs, GridContainer, GridItem } from '../../components/layout';
import { useSnackbar } from '../../components/feedback';
import { paths } from '../../constants/routes';
import { findBoutique } from '../../data/boutiques';
import { ActionBanner } from '../../features/orders/components/ActionBanner';
import { CancelBookingButton } from '../../features/orders/components/CancelBookingButton';
import { FabricCard } from '../../features/orders/components/FabricCard';
import { FestivePromoCard } from '../../features/orders/components/FestivePromoCard';
import { OrderJourney } from '../../features/orders/components/OrderJourney';
import { OrderMeasurementsCard } from '../../features/orders/components/OrderMeasurementsCard';
import { OrderNotice } from '../../features/orders/components/OrderNotice';
import { OrderSummaryCard } from '../../features/orders/components/OrderSummaryCard';
import { RescheduleVisitDialog } from '../../features/orders/components/RescheduleVisitDialog';
import { StatusHero } from '../../features/orders/components/StatusHero';
import { TailorCard } from '../../features/orders/components/TailorCard';
import { LiveTripMap } from '../../features/trips/LiveTripMap';
import { firstName } from '../../features/orders/utils/copy';
import { orderCrumbs } from '../../features/orders/utils/crumbs';
import { canReschedule, useOrders } from '../../store';
import type { Order } from '../../types/models';
import { formatINR } from '../../utils/format';
import { openInNewTab, orderChatHref } from '../../utils/contact';
import { ADVANCE_PCT } from '../../contract';
import { orderSplit, orderTotal } from '../../utils/orders';

/** Plum banner under the fabric card: pay the balance / confirm delivery, or pay the advance. */
function NextStepBanner({ order }: { order: Order }) {
  const { advance, balance } = orderSplit(order);
  if (order.status === 'outForDelivery') {
    return order.balance ? (
      <ActionBanner
        title="Received your outfit?"
        text={order.balance.method === 'cash' ? `Give ${formatINR(balance)} cash to the delivery partner, check the fit and rate your tailor.` : 'Check the fit and rate your tailor.'}
        action={{ label: 'Confirm delivery', to: paths.delivered(order.id) }}
      />
    ) : (
      <ActionBanner
        title={`Balance due · ${formatINR(balance)}`}
        text={`Your outfit is on the way. Pay the rest online now, or in cash to the delivery partner.`}
        action={{ label: `Pay ${formatINR(balance)}`, to: paths.delivered(order.id) }}
      />
    );
  }
  if (order.status === 'awaitingPayment') {
    return (
      <ActionBanner
        title={`Advance due · ${formatINR(advance)}`}
        text={`${firstName(order.tailor.name)} confirmed the final bill of ${formatINR(orderTotal(order))} after measurements. Pay ${ADVANCE_PCT}% to start stitching; ${formatINR(balance)} at delivery.`}
        action={{ label: `Pay ${formatINR(advance)}`, to: paths.pay(order.id) }}
      />
    );
  }
  return null;
}

/** Track order (design 08) — stage-aware banner, journey, the tailor's measurements, fabric, tailor, order summary & free cancellation. */
export function TrackOrder() {
  const { orderId } = useParams();
  const { getOrder } = useOrders();
  const { showInfo } = useSnackbar();
  const [rescheduling, setRescheduling] = useState(false);
  const order = getOrder(orderId);

  if (!order) {
    return (
      <OrderNotice
        crumbs={orderCrumbs(undefined)}
        icon="search"
        title="Order not found"
        action={{ label: 'Go to my orders', to: paths.account('orders') }}
      >
        We couldn’t find order {orderId ? <b>#{orderId}</b> : 'this order'}. It may belong to another account — check
        your orders list.
      </OrderNotice>
    );
  }

  const boutique = findBoutique(order.boutiqueId);
  const chat = () => {
    openInNewTab(orderChatHref(order));
    showInfo(`Opening WhatsApp chat with ${firstName(order.tailor.name)}`);
  };

  return (
    <>
      <Breadcrumbs items={orderCrumbs(order.id)} />
      <Box component="section" className="wrap" sx={{ pt: '18px', pb: { xs: 7, md: 10 } }}>
        <GridContainer spacing={{ xs: 2.75, md: 3.75 }}>
          <GridItem size={{ xs: 12, md: 7, lg: 8 }} sx={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <StatusHero order={order} onChat={chat} />
            {order.trip && !order.trip.endedAt && (
              <LiveTripMap orderId={order.id} boutique={boutique?.name ?? 'Your tailor'} trip={order.trip} pin={order.pin ?? null} height={340} />
            )}
            <OrderJourney order={order} />
            <OrderMeasurementsCard order={order} />
            {order.fabric && <FabricCard fabric={order.fabric} visitCode={order.visit.code} />}
            <NextStepBanner order={order} />
          </GridItem>
          <GridItem
            component="aside"
            size={{ xs: 12, md: 5, lg: 4 }}
            sx={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: '18px', alignSelf: 'flex-start' }}
          >
            <TailorCard tailor={order.tailor} boutique={boutique} onChat={chat} />
            <OrderSummaryCard order={order} />
            {canReschedule(order) && (
              <Button variant="outline" size="md" startIcon="calendar" fullWidth onClick={() => setRescheduling(true)}>
                Reschedule visit
              </Button>
            )}
            <CancelBookingButton order={order} />
            <FestivePromoCard />
          </GridItem>
        </GridContainer>
      </Box>
      {rescheduling && <RescheduleVisitDialog order={order} open onClose={() => setRescheduling(false)} />}
    </>
  );
}
