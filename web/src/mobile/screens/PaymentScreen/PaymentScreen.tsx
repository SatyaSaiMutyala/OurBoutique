import { useId, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSnackbar } from '../../../components/feedback';
import { paths } from '../../../constants/routes';
import { findBoutique } from '../../../data/boutiques';
import { PAYMENT_METHODS } from '../../../data/payments';
import { useOrders } from '../../../store';
import type { Order } from '../../../types/models';
import { formatINR } from '../../../utils/format';
import { customerStage, orderStatusLabel, orderTotal } from '../../../utils/orders';
import { AppHeader, AppScreen, AppText, StickyFooter } from '../../components';
import { app } from '../../theme';
import { InfoBanner } from '../TrackOrderScreen/components/InfoBanner';
import { OrderNotice } from '../TrackOrderScreen/components/OrderNotice';
import { boutiqueName } from '../TrackOrderScreen/journey';
import { fadeUp } from '../TrackOrderScreen/tokens';
import { BillDetails, type BillLine } from './components/BillDetails';
import { PayButton } from './components/PayButton';
import { PaymentHero, PaymentTitleRow } from './components/PaymentHeader';
import { PaymentMethodOption } from './components/PaymentMethodOption';

/** Final bill after measurements: stored bill lines, coupon, total (no platform fee). */
function billLines(order: Order): BillLine[] {
  const lines: BillLine[] = order.bill.map(l => ({ label: l.label, amount: l.amount }));
  if (order.discount?.amount) lines.push({ label: `Coupon ${order.discount.code}`, amount: order.discount.amount, emphasis: 'discount' });
  lines.push({ label: 'Total to pay', amount: orderTotal(order), emphasis: 'total', dividerBefore: true });
  return lines;
}

function PaymentView({ order }: { order: Order }) {
  const navigate = useNavigate();
  const { showError, showSuccess } = useSnackbar();
  const { payOrder } = useOrders();
  const [methodIndex, setMethodIndex] = useState(0);
  const headingId = useId();
  const method = PAYMENT_METHODS[methodIndex];
  const amount = formatINR(orderTotal(order));
  const boutique = findBoutique(order.boutiqueId);

  const pay = () => {
    if (!payOrder(order.id, method.label)) {
      showError(`#${order.id} has no payment due right now`);
      return;
    }
    navigate(paths.track(order.id), { replace: true });
    showSuccess(`${amount} paid · stitching has started`);
  };

  return (
    <AppScreen
      padding="0 0 16px"
      header={
        <AppHeader decoration={false} titleRow={<PaymentTitleRow backTo={paths.track(order.id)} />}>
          <PaymentHero
            avatar={boutique?.image ?? order.tailor.avatar}
            payee={boutiqueName(order)}
            amount={amount}
            note={`Measurements done · Order #${order.id}`}
          />
        </AppHeader>
      }
      footer={
        <StickyFooter>
          <PayButton title={`Pay ${amount} with ${method.shortName}`} onClick={pay} />
        </StickyFooter>
      }
    >
      <div className={fadeUp(0)}>
        <InfoBanner
          tone="promo"
          icon="ruler"
          message={`${order.tailor.name} took your measurements on ${order.measuredOn ?? order.visit.date}. Pay now to start stitching.`}
        />
      </div>

      <div className={fadeUp(1)} style={{ marginTop: 8 }}>
        <BillDetails lines={billLines(order)} />
      </div>

      <div className={fadeUp(2)} style={{ marginTop: 8, background: app.colors.surface }}>
        <div style={{ padding: '14px 16px 6px' }}>
          <AppText as="h2" id={headingId} size={15} weight="bold">
            Pay using
          </AppText>
        </div>
        <div role="radiogroup" aria-labelledby={headingId}>
          {PAYMENT_METHODS.map((m, i) => (
            <PaymentMethodOption
              key={m.id}
              label={m.label}
              subtitle={m.sub}
              glyph={m.glyph}
              tint={m.tint}
              glyphColor={m.tone}
              selected={i === methodIndex}
              onSelect={() => setMethodIndex(i)}
            />
          ))}
        </div>
      </div>
    </AppScreen>
  );
}

function nothingToPayReason(order: Order): string {
  switch (customerStage(order)) {
    case 'requested':
    case 'visitScheduled':
      return 'You’ll pay the final bill in the app once your tailor has taken measurements.';
    case 'cancelled':
      return 'This booking was cancelled — nothing was charged.';
    default:
      return 'This order is already paid in full — nothing is collected on delivery.';
  }
}

/** Pay for stitching (app PaymentScreen) — reached only after the tailor's home measurement. */
export function PaymentScreen() {
  const { orderId } = useParams();
  const { getOrder } = useOrders();
  const order = getOrder(orderId);

  if (!order) {
    return (
      <OrderNotice screenTitle="Pay for stitching" icon="search" title="Order not found" action={{ label: 'Go to my orders', to: paths.account('orders') }}>
        We couldn’t find order {orderId ? <b>#{orderId}</b> : 'this order'}, so there’s nothing to pay here.
      </OrderNotice>
    );
  }

  if (order.status !== 'awaitingPayment') {
    return (
      <OrderNotice screenTitle="Pay for stitching" icon="wallet" title="Nothing to pay right now" action={{ label: 'Track this order', to: paths.track(order.id) }}>
        Order <b>#{order.id}</b> · {orderStatusLabel(order)}.
        <br />
        {nothingToPayReason(order)}
      </OrderNotice>
    );
  }

  return <PaymentView order={order} />;
}
