import { Box } from '@mui/material';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useSnackbar } from '../../components/feedback';
import { Breadcrumbs, GridContainer, GridItem } from '../../components/layout';
import { paths } from '../../constants/routes';
import { findBoutique } from '../../data/boutiques';
import { DeliveryFeedbackForm, type DeliveryFeedback } from '../../features/orders/components/DeliveryFeedbackForm';
import { DeliverySuccess } from '../../features/orders/components/DeliverySuccess';
import { OrderNotice } from '../../features/orders/components/OrderNotice';
import { OrderSummaryCard } from '../../features/orders/components/OrderSummaryCard';
import { TailorCard } from '../../features/orders/components/TailorCard';
import { firstName } from '../../features/orders/utils/copy';
import { orderCrumbs } from '../../features/orders/utils/crumbs';
import { useAuth, useOrders } from '../../store';
import { openInNewTab, orderChatHref } from '../../utils/contact';
import { formatINR } from '../../utils/format';
import { orderSplit, orderStatusLabel } from '../../utils/orders';
import { BalanceDueCard } from '../../features/orders/components/BalanceDueCard';

const PAGE = 'Confirm delivery';

/** Settle the balance (online or cash), confirm delivery & rate the tailor, then a thank-you with a scratch card. */
export function OrderDelivered() {
  const { orderId } = useParams();
  const { getOrder, confirmDelivery } = useOrders();
  const { user } = useAuth();
  const { showInfo, showError, showSuccess } = useSnackbar();
  const [needsAlteration, setNeedsAlteration] = useState(false);
  const order = getOrder(orderId);

  if (!order) {
    return (
      <OrderNotice
        crumbs={orderCrumbs(undefined)}
        icon="search"
        title="Order not found"
        action={{ label: 'Go to my orders', to: paths.account('orders') }}
      >
        We couldn’t find order {orderId ? <b>#{orderId}</b> : 'this order'}. Check your orders list.
      </OrderNotice>
    );
  }

  // Delivered and rated → thank-you. A delivered order without a rating can still be rated below.
  if (order.status === 'delivered' && order.rating) {
    return (
      <>
        <Breadcrumbs items={orderCrumbs(order.id, 'Delivered')} />
        <DeliverySuccess order={order} userName={user.name} needsAlteration={needsAlteration} />
      </>
    );
  }

  if (order.status !== 'outForDelivery' && order.status !== 'delivered') {
    return (
      <OrderNotice
        crumbs={orderCrumbs(order.id, PAGE)}
        icon="truck"
        title="This order isn’t out for delivery yet"
        action={{ label: 'Track this order', to: paths.track(order.id) }}
      >
        Order <b>#{order.id}</b> · {orderStatusLabel(order)}. You can confirm and rate once it reaches your door.
      </OrderNotice>
    );
  }

  const confirm = ({ rating, review, fit }: DeliveryFeedback) => {
    if (order.status === 'outForDelivery' && !order.balance) {
      showError(`Please pay the ${formatINR(orderSplit(order).balance)} balance first — online, or choose cash.`);
      return;
    }
    if (!confirmDelivery(order.id, rating, review)) {
      showError(`Order #${order.id} isn’t out for delivery, so it can’t be confirmed yet.`);
      return;
    }
    setNeedsAlteration(fit === 'alteration');
    showSuccess(`Delivery confirmed · thanks for rating ${firstName(order.tailor.name)}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <Breadcrumbs items={orderCrumbs(order.id, PAGE)} />
      <Box component="section" className="wrap" sx={{ pt: '18px', pb: { xs: 7, md: 10 } }}>
        <GridContainer spacing={{ xs: 2.75, md: 3.75 }}>
          <GridItem size={{ xs: 12, md: 7, lg: 8 }} sx={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <BalanceDueCard order={order} />
            <DeliveryFeedbackForm order={order} onConfirm={confirm} />
          </GridItem>
          <GridItem
            component="aside"
            size={{ xs: 12, md: 5, lg: 4 }}
            sx={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: '18px', alignSelf: 'flex-start' }}
          >
            <TailorCard
              tailor={order.tailor}
              boutique={findBoutique(order.boutiqueId)}
              onChat={() => {
                openInNewTab(orderChatHref(order));
                showInfo(`Opening WhatsApp chat with ${firstName(order.tailor.name)}`);
              }}
            />
            <OrderSummaryCard order={order} />
          </GridItem>
        </GridContainer>
      </Box>
    </>
  );
}
