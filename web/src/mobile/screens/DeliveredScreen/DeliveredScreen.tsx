import { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Icon } from '../../../components/common';
import { useSnackbar } from '../../../components/feedback';
import { paths } from '../../../constants/routes';
import { findBoutique } from '../../../data/boutiques';
import { useOrders } from '../../../store';
import type { Order } from '../../../types/models';
import { formatINR } from '../../../utils/format';
import { orderSplit, orderStatusLabel, orderTotal } from '../../../utils/orders';
import { BalanceDueCard } from '../../../features/orders/components/BalanceDueCard';
import { AppHeader, AppScreen, AppText, StickyFooter } from '../../components';
import { PillButton } from '../../components/brand';
import { app } from '../../theme';
import { InfoBanner } from '../TrackOrderScreen/components/InfoBanner';
import { OrderNotice } from '../TrackOrderScreen/components/OrderNotice';
import { boutiqueName } from '../TrackOrderScreen/journey';
import { brandCard, fadeUp, ORDER_BODY_PADDING } from '../TrackOrderScreen/ui';
import { DeliveredItemCard } from './components/DeliveredItemCard';
import { DeliveryChecklist } from './components/DeliveryChecklist';
import { RatingCard } from './components/RatingCard';
import { ScratchCardBanner } from './components/ScratchCardBanner';
import { scratchUpTo } from '../../../data/rewards';
import { SuccessHero } from './components/SuccessHero';

const DELIVERY_CHECKLIST = ['All items received', 'Fit checked at home', 'Fabric leftovers returned'] as const;
const CHECKLIST_DEFAULT = [true, true, false];
const RATING_LABELS = ['Tap to rate', 'Poor', 'Okay', 'Good', 'Loved it!', 'Excellent!'] as const;
const RATING_TAGS = ['Perfect fit', 'Neat finishing', 'On time', 'Polite tailor', 'Good fabric care'] as const;
const RATING_DEFAULTS = { rating: 4, tags: [0, 1] };

const paidCaption = (order: Order) => {
  const { advance, balance } = orderSplit(order);
  if (!order.balance) return `Advance ${formatINR(advance)} paid · pay the ${formatINR(balance)} balance above first`;
  return order.balance.method === 'cash'
    ? `Advance ${formatINR(advance)} paid · give ${formatINR(balance)} cash to the delivery partner`
    : `Advance ${formatINR(advance)} + balance ${formatINR(balance)} paid · nothing more to pay`;
};

/** Step 1: settle the balance (online or cash) and a quick checklist. */
function ConfirmStep({ order, onConfirmed }: { order: Order; onConfirmed: () => void }) {
  const { showError } = useSnackbar();
  const [checked, setChecked] = useState(CHECKLIST_DEFAULT);
  const toggle = (i: number) => setChecked(prev => prev.map((v, j) => (j === i ? !v : v)));

  const { balance } = orderSplit(order);
  const confirm = () => {
    if (order.status === 'outForDelivery' && !order.balance) {
      showError(`Please pay the ${formatINR(balance)} balance first — online, or choose cash`);
      return;
    }
    if (!checked[0]) {
      showError('Please confirm you received all items');
      return;
    }
    onConfirmed();
  };

  const subtitle = [order.people, order.fabric?.colour].filter(Boolean).join(' · ');

  return (
    <AppScreen
      padding={ORDER_BODY_PADDING}
      header={<AppHeader title="Confirm delivery" subtitle={`Order #${order.id} · ${order.item}`} backTo={paths.track(order.id)} />}
      footer={
        <StickyFooter
          caption={order.balance ? (order.balance.method === 'cash' ? 'Cash to partner' : 'Fully paid') : 'Balance due'}
          value={formatINR(order.balance?.paidOn ? orderTotal(order) : balance)}
        >
          <PillButton onClick={confirm} fullWidth size="lg" icon="check">
            Confirm Delivery
          </PillButton>
        </StickyFooter>
      }
    >
      <div className={fadeUp(0)} style={{ marginBottom: 14 }}>
        <BalanceDueCard order={order} compact />
      </div>
      <div className={fadeUp(0)}>
        <DeliveredItemCard image={order.image} title={order.item} subtitle={subtitle} deliveredBy={order.deliveryAgent?.name ?? 'our partner'} />
      </div>
      <div className={fadeUp(1)} style={{ marginTop: 14 }}>
        <DeliveryChecklist title="Quick check before confirming" items={DELIVERY_CHECKLIST} checked={checked} onToggle={toggle} />
      </div>
      <div className={fadeUp(2)} style={{ marginTop: 14 }}>
        <InfoBanner tone="success" icon="shieldCheck" message={paidCaption(order)} />
      </div>
      <div className={fadeUp(3)} style={{ marginTop: 10 }}>
        <InfoBanner tone="peach" icon="scissors" message="Issue with fit? Free alteration within 7 days." />
      </div>
    </AppScreen>
  );
}

/** Step 2: success card + rating; submitting confirms delivery with the rating. */
function RateStep({ order }: { order: Order }) {
  const navigate = useNavigate();
  const { showInfo, showSuccess } = useSnackbar();
  const { confirmDelivery } = useOrders();
  const [rating, setRating] = useState(order.rating ?? RATING_DEFAULTS.rating);
  const [tags, setTags] = useState<number[]>(RATING_DEFAULTS.tags);
  const boutique = boutiqueName(order);

  const toggleTag = (i: number) => setTags(prev => (prev.includes(i) ? prev.filter(x => x !== i) : [...prev, i]));

  const submit = async () => {
    if (!rating) {
      showInfo('Tap a star to rate your experience');
      return;
    }
    const review = [...tags].sort((a, b) => a - b).map(i => RATING_TAGS[i]).join(', ');
    // Not out for delivery yet, or the balance is still due: the server says so.
    if (!(await confirmDelivery(order.id, rating, review || undefined))) return;
    navigate(paths.account('orders'), { replace: true });
    showSuccess(`Thanks for rating ${boutique}!`);
  };

  return (
    <AppScreen
      padding={ORDER_BODY_PADDING}
      header={<AppHeader title="Order delivered" subtitle={`Order #${order.id} · ${order.item}`} backTo={paths.track(order.id)} />}
      footer={
        <StickyFooter>
          <PillButton onClick={() => void submit()} fullWidth size="lg" icon="star">
            Submit Rating
          </PillButton>
        </StickyFooter>
      }
    >
      <div className="fu">
        <SuccessHero
          title="Your outfit has arrived!"
          amount={formatINR(orderTotal(order))}
          caption={`Order #${order.id} complete · ${order.balance?.method === 'cash' ? 'balance paid in cash' : 'fully paid'}`}
        />
      </div>
      <div className={fadeUp(4)} style={{ marginTop: 14 }}>
        <RatingCard
          avatar={findBoutique(order.boutiqueId)?.image ?? order.tailor.avatar}
          boutique={boutique}
          rating={rating}
          onRate={setRating}
          label={RATING_LABELS[rating]}
          tags={RATING_TAGS}
          selectedTags={tags}
          onToggleTag={toggleTag}
        />
      </div>
      <div className={fadeUp(5)} style={{ marginTop: 14 }}>
        <ScratchCardBanner title="Win a scratch card!" subtitle={`Rate to unlock up to ${scratchUpTo()}`} to={paths.account('rewards')} />
      </div>
    </AppScreen>
  );
}

/** Delivered and rated already — thank-you view. */
function DoneView({ order }: { order: Order }) {
  const rating = order.rating ?? 0;
  return (
    <AppScreen
      padding={ORDER_BODY_PADDING}
      header={<AppHeader title="Order delivered" subtitle={`Order #${order.id} · ${order.item}`} backTo={paths.account('orders')} />}
      footer={
        <StickyFooter>
          <div style={{ display: 'flex', gap: 10 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <PillButton variant="outline" icon={null} fullWidth size="lg" to={paths.track(order.id)}>
                Track order
              </PillButton>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <PillButton fullWidth size="lg" to={paths.account('orders')}>
                My orders
              </PillButton>
            </div>
          </div>
        </StickyFooter>
      }
    >
      <div className="fu">
        <SuccessHero
          title="Delivered & loved"
          amount={formatINR(orderTotal(order))}
          caption={`Order #${order.id} · delivered ${order.deliveredOn ?? ''}`.trim()}
        />
      </div>
      <section
        className={fadeUp(4)}
        style={brandCard({ marginTop: 14, padding: '18px 16px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 })}
      >
        <AppText as="h2" family="serif" size={19} weight="bold" color={app.brand.heading} align="center">
          {`Thanks for rating ${boutiqueName(order)}`}
        </AppText>
        <div role="img" aria-label={`Rated ${rating} out of 5`} style={{ display: 'flex', gap: 6 }}>
          {[1, 2, 3, 4, 5].map(n => (
            <Icon
              key={n}
              name="star"
              size={26}
              color={n <= rating ? app.brand.star : app.brand.stepIdle}
              fill={n <= rating ? app.brand.star : app.colors.white}
              strokeWidth={1.3}
            />
          ))}
        </div>
        {order.review ? (
          <AppText size={13.5} color={app.brand.textMuted} align="center">
            {order.review}
          </AppText>
        ) : null}
      </section>
      <div className={fadeUp(5)} style={{ marginTop: 14 }}>
        <InfoBanner tone="peach" icon="scissors" message="Issue with fit? Free alteration within 7 days." />
      </div>
    </AppScreen>
  );
}

/** Confirm delivery → rate (two steps on one route, `?step=rate`). Nothing is paid on delivery. */
export function DeliveredScreen() {
  const { orderId } = useParams();
  const [params, setParams] = useSearchParams();
  const { getOrder } = useOrders();
  const order = getOrder(orderId);

  if (!order) {
    return (
      <OrderNotice screenTitle="Confirm delivery" icon="search" title="Order not found" action={{ label: 'Go to my orders', to: paths.account('orders') }}>
        We couldn’t find order {orderId ? <b>#{orderId}</b> : 'this order'}. Check your orders list.
      </OrderNotice>
    );
  }

  if (order.status === 'delivered' && order.rating) return <DoneView order={order} />;

  if (order.status !== 'outForDelivery' && order.status !== 'delivered') {
    return (
      <OrderNotice
        screenTitle="Confirm delivery"
        icon="truck"
        title="This order isn’t out for delivery yet"
        action={{ label: 'Track this order', to: paths.track(order.id) }}
      >
        Order <b>#{order.id}</b> · {orderStatusLabel(order)}. You can confirm and rate once it reaches your door.
      </OrderNotice>
    );
  }

  // A delivered order without a rating goes straight to rating.
  if (order.status === 'delivered' || params.get('step') === 'rate') return <RateStep order={order} />;

  return <ConfirmStep order={order} onConfirmed={() => setParams({ step: 'rate' })} />;
}
