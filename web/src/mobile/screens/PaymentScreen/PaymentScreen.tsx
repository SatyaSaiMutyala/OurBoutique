import { useId, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSnackbar } from '../../../components/feedback';
import { paths } from '../../../constants/routes';
import { findBoutique } from '../../../data/boutiques';
import { PAYMENT_METHODS } from '../../../data/payments';
import { useOrders } from '../../../store';
import type { Order } from '../../../types/models';
import { formatINR } from '../../../utils/format';
import { customerStage, orderSplit, orderStatusLabel, orderTotal, paymentDue, type PaymentDue } from '../../../utils/orders';
import { AppHeader, AppScreen, AppText, StickyFooter } from '../../components';
import { app } from '../../theme';
import { InfoBanner } from '../TrackOrderScreen/components/InfoBanner';
import { OrderNotice } from '../TrackOrderScreen/components/OrderNotice';
import { boutiqueName } from '../TrackOrderScreen/journey';
import { fadeUp, ORDER_BODY_PADDING } from '../TrackOrderScreen/ui';
import { BillDetails, type BillLine } from './components/BillDetails';
import { PayButton } from './components/PayButton';
import { PaymentAmountCard } from './components/PaymentAmountCard';
import { PaymentMethodOption } from './components/PaymentMethodOption';

/** Final bill after measurements: stored bill lines, coupon, total (no platform fee), then the split. */
function billLines(order: Order, due: PaymentDue): BillLine[] {
  const { advance, balance } = orderSplit(order);
  const lines: BillLine[] = order.bill.map(l => ({ label: l.label, amount: l.amount }));
  if (order.discount?.amount) lines.push({ label: `Coupon ${order.discount.code}`, amount: order.discount.amount, emphasis: 'discount' });
  if (order.rewards) lines.push({ label: 'Rewards', amount: order.rewards, emphasis: 'discount' });
  lines.push({ label: 'Order total', amount: orderTotal(order), dividerBefore: true });
  if (due.kind === 'advance') {
    lines.push({ label: `Pay now · ${due.label}`, amount: advance, emphasis: 'total' });
    lines.push({ label: 'At delivery (online or cash)', amount: balance });
  } else {
    lines.push({ label: 'Advance paid', amount: advance });
    lines.push({ label: 'Pay now · balance', amount: balance, emphasis: 'total' });
  }
  return lines;
}

function PaymentView({ order, due }: { order: Order; due: PaymentDue }) {
  const navigate = useNavigate();
  const { showSuccess } = useSnackbar();
  const { payOrder, payBalance } = useOrders();
  const [methodIndex, setMethodIndex] = useState(0);
  const headingId = useId();
  const method = PAYMENT_METHODS[methodIndex];
  const amount = formatINR(due.amount);
  const boutique = findBoutique(order.boutiqueId);

  const [paying, setPaying] = useState(false);
  const pay = async () => {
    if (paying) return;
    setPaying(true);
    const ok = due.kind === 'advance' ? await payOrder(order.id, method.label) : await payBalance(order.id, method.label);
    if (!ok) {
      // The server's sentence is already shown.
      setPaying(false);
      return;
    }
    if (due.kind === 'advance') {
      navigate(paths.track(order.id), { replace: true });
      showSuccess(`Advance of ${amount} paid · stitching has started`);
    } else {
      navigate(paths.delivered(order.id), { replace: true });
      showSuccess(`Balance of ${amount} paid · confirm delivery once you have your outfit`);
    }
  };

  return (
    <AppScreen
      padding={ORDER_BODY_PADDING}
      header={<AppHeader title={due.kind === 'advance' ? 'Pay advance' : 'Pay balance'} subtitle={`Order #${order.id} · ${order.item}`} backTo={paths.track(order.id)} />}
      footer={
        <StickyFooter>
          <PayButton title={`Pay ${amount} with ${method.shortName}`} onClick={() => void pay()} />
        </StickyFooter>
      }
    >
      <PaymentAmountCard
        avatar={boutique?.image ?? order.tailor.avatar}
        payee={boutiqueName(order)}
        amount={amount}
        note={due.kind === 'advance' ? `${due.label} · Order #${order.id}` : `Balance at delivery · Order #${order.id}`}
      />

      <div className={fadeUp(1)} style={{ marginTop: 14 }}>
        <InfoBanner
          tone="success"
          icon="ruler"
          message={
            due.kind === 'advance'
              ? `${order.tailor.name} took your measurements on ${order.measuredOn ?? order.visit.date}. Pay the advance now to start stitching; the rest at delivery.`
              : 'Your outfit is on the way. Pay the balance now, or choose cash on the delivery screen.'
          }
        />
      </div>

      <div className={fadeUp(2)} style={{ marginTop: 14 }}>
        <BillDetails lines={billLines(order, due)} />
      </div>

      <section className={fadeUp(3)} aria-labelledby={headingId} style={{ marginTop: 18 }}>
        <AppText as="h2" id={headingId} family="serif" size={19} weight="bold" color={app.brand.heading} style={{ marginBottom: 10 }}>
          Pay using
        </AppText>
        <div role="radiogroup" aria-labelledby={headingId} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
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
      </section>
    </AppScreen>
  );
}

function nothingToPayReason(order: Order): string {
  switch (customerStage(order)) {
    case 'requested':
    case 'visitScheduled':
      return 'You’ll pay the advance in the app once your tailor has taken measurements; the rest at delivery.';
    case 'cancelled':
      return 'This booking was cancelled — nothing was charged.';
    case 'stitching':
      return 'The advance is paid. You’ll pay the balance when your outfit is out for delivery.';
    case 'outForDelivery':
      return order.balance?.method === 'cash'
        ? `You chose cash: give ${formatINR(orderSplit(order).balance)} to the delivery partner.`
        : 'The balance is paid — confirm delivery once you have your outfit.';
    default:
      return 'This order is fully paid.';
  }
}

/** Pay the advance (after the tailor's home measurement) or the balance (out for delivery). No platform fee. */
export function PaymentScreen() {
  const { orderId } = useParams();
  const { getOrder } = useOrders();
  const order = getOrder(orderId);

  if (!order) {
    return (
      <OrderNotice screenTitle="Payment" icon="search" title="Order not found" action={{ label: 'Go to my orders', to: paths.account('orders') }}>
        We couldn’t find order {orderId ? <b>#{orderId}</b> : 'this order'}, so there’s nothing to pay here.
      </OrderNotice>
    );
  }

  const due = paymentDue(order);
  if (!due) {
    return (
      <OrderNotice screenTitle="Payment" icon="wallet" title="Nothing to pay right now" action={{ label: 'Track this order', to: paths.track(order.id) }}>
        Order <b>#{order.id}</b> · {orderStatusLabel(order)}.
        <br />
        {nothingToPayReason(order)}
      </OrderNotice>
    );
  }

  return <PaymentView order={order} due={due} />;
}
