import { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Icon } from '../../../components/common';
import { useSnackbar } from '../../../components/feedback';
import { paths } from '../../../constants/routes';
import { findBoutique } from '../../../data/boutiques';
import { useOrders } from '../../../store';
import type { Order } from '../../../types/models';
import { formatINR } from '../../../utils/format';
import { orderStatusLabel, orderTotal } from '../../../utils/orders';
import { AppButton, AppHeader, AppScreen, AppText, StickyFooter } from '../../components';
import { app } from '../../theme';
import { InfoBanner } from '../TrackOrderScreen/components/InfoBanner';
import { OrderNotice } from '../TrackOrderScreen/components/OrderNotice';
import { boutiqueName } from '../TrackOrderScreen/journey';
import { fadeUp, orderColors } from '../TrackOrderScreen/tokens';
import { DeliveredItemCard } from './components/DeliveredItemCard';
import { DeliveryChecklist } from './components/DeliveryChecklist';
import { RatingCard } from './components/RatingCard';
import { ScratchCardBanner } from './components/ScratchCardBanner';
import { SuccessHero } from './components/SuccessHero';

const DELIVERY_CHECKLIST = ['All items received', 'Fit checked at home', 'Fabric leftovers returned'] as const;
const CHECKLIST_DEFAULT = [true, true, false];
const RATING_LABELS = ['Tap to rate', 'Poor', 'Okay', 'Good', 'Loved it!', 'Excellent!'] as const;
const RATING_TAGS = ['Perfect fit', 'Neat finishing', 'On time', 'Polite tailor', 'Good fabric care'] as const;
const RATING_DEFAULTS = { rating: 4, tags: [0, 1] };

const paidCaption = (order: Order) => `Paid ${order.paidOn ? `on ${order.paidOn}` : 'after measurements'} · nothing more to pay`;

/** Step 1 (app ConfirmDeliveryScreen): quick checklist — nothing to pay here. */
function ConfirmStep({ order, onConfirmed }: { order: Order; onConfirmed: () => void }) {
  const { showError } = useSnackbar();
  const [checked, setChecked] = useState(CHECKLIST_DEFAULT);
  const toggle = (i: number) => setChecked(prev => prev.map((v, j) => (j === i ? !v : v)));

  const confirm = () => {
    if (!checked[0]) {
      showError('Please confirm you received all items');
      return;
    }
    onConfirmed();
  };

  const subtitle = [order.people, order.fabric?.colour].filter(Boolean).join(' · ');

  return (
    <AppScreen
      padding="0 0 16px"
      header={<AppHeader title="Confirm delivery" subtitle={`Tailor marked #${order.id} as ready`} backTo={paths.track(order.id)} />}
      footer={
        <StickyFooter caption="Already paid" value={formatINR(orderTotal(order))}>
          <AppButton onClick={confirm}>Confirm Delivery</AppButton>
        </StickyFooter>
      }
    >
      <div className={fadeUp(0)}>
        <DeliveredItemCard image={order.image} title={order.item} subtitle={subtitle} deliveredBy={order.deliveryAgent?.name ?? 'our partner'} />
      </div>
      <div className={fadeUp(1)} style={{ marginTop: 8 }}>
        <DeliveryChecklist title="Quick check before confirming" items={DELIVERY_CHECKLIST} checked={checked} onToggle={toggle} />
      </div>
      <div className={fadeUp(2)} style={{ marginTop: 8 }}>
        <InfoBanner tone="promo" icon="shieldCheck" message={paidCaption(order)} />
      </div>
      <div className={fadeUp(3)} style={{ marginTop: 8 }}>
        <InfoBanner tone="peach" icon="info" message="Issue with fit? Free alteration within 7 days." />
      </div>
    </AppScreen>
  );
}

/** Step 2 (app DeliveredRateScreen): success hero + rating; submitting confirms delivery with the rating. */
function RateStep({ order }: { order: Order }) {
  const navigate = useNavigate();
  const { showError, showInfo, showSuccess } = useSnackbar();
  const { confirmDelivery } = useOrders();
  const [rating, setRating] = useState(order.rating ?? RATING_DEFAULTS.rating);
  const [tags, setTags] = useState<number[]>(RATING_DEFAULTS.tags);
  const boutique = boutiqueName(order);

  const toggleTag = (i: number) => setTags(prev => (prev.includes(i) ? prev.filter(x => x !== i) : [...prev, i]));

  const submit = () => {
    if (!rating) {
      showInfo('Tap a star to rate your experience');
      return;
    }
    const review = [...tags].sort((a, b) => a - b).map(i => RATING_TAGS[i]).join(', ');
    if (!confirmDelivery(order.id, rating, review || undefined)) {
      showError(`#${order.id} isn’t out for delivery yet`);
      return;
    }
    navigate(paths.account('orders'), { replace: true });
    showSuccess(`Thanks for rating ${boutique}!`);
  };

  return (
    <AppScreen
      constrain={false}
      padding="0 0 16px"
      footer={
        <StickyFooter>
          <AppButton onClick={submit}>Submit Rating</AppButton>
        </StickyFooter>
      }
    >
      <SuccessHero
        title="Order delivered"
        amount={formatINR(orderTotal(order))}
        caption={`Order #${order.id} complete · paid after measurements`}
        height={252}
      />
      <div style={{ maxWidth: app.maxWidth, margin: '0 auto' }}>
        <div className={fadeUp(4)}>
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
        <div className={fadeUp(5)} style={{ marginTop: 8 }}>
          <ScratchCardBanner title="You won a scratch card!" subtitle="Rate to unlock it" to={paths.account('rewards')} />
        </div>
      </div>
    </AppScreen>
  );
}

/** Delivered and rated already — thank-you (desktop OrderDelivered shows its success view here). */
function DoneView({ order }: { order: Order }) {
  const rating = order.rating ?? 0;
  return (
    <AppScreen
      constrain={false}
      padding="0 0 16px"
      footer={
        <StickyFooter>
          <div style={{ display: 'flex', gap: 10 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <AppButton variant="outline" shine={false} to={paths.track(order.id)}>
                Track order
              </AppButton>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <AppButton to={paths.account('orders')}>My orders</AppButton>
            </div>
          </div>
        </StickyFooter>
      }
    >
      <SuccessHero
        title="Order delivered"
        amount={formatINR(orderTotal(order))}
        caption={`Order #${order.id} · delivered ${order.deliveredOn ?? ''}`.trim()}
        height={252}
      />
      <div style={{ maxWidth: app.maxWidth, margin: '0 auto' }}>
        <div
          className={fadeUp(4)}
          style={{ background: app.colors.surface, padding: '18px 16px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}
        >
          <AppText as="h2" size={16} weight="bold" align="center">
            {`Thanks for rating ${boutiqueName(order)}`}
          </AppText>
          <div role="img" aria-label={`Rated ${rating} out of 5`} style={{ display: 'flex', gap: 6 }}>
            {[1, 2, 3, 4, 5].map(n => (
              <Icon
                key={n}
                name="star"
                size={26}
                color={n <= rating ? orderColors.starStroke : orderColors.starEmpty}
                fill={n <= rating ? orderColors.starFill : app.colors.white}
                strokeWidth={1.3}
              />
            ))}
          </div>
          {order.review ? (
            <AppText size={13.5} color="textMuted" align="center">
              {order.review}
            </AppText>
          ) : null}
        </div>
        <div className={fadeUp(5)} style={{ marginTop: 8 }}>
          <InfoBanner tone="peach" icon="info" message="Issue with fit? Free alteration within 7 days." />
        </div>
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
