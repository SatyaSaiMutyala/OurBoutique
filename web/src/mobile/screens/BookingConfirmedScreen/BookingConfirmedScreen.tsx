import { useNavigate, useParams } from 'react-router-dom';
import { useSnackbar } from '../../../components/feedback';
import { paths } from '../../../constants/routes';
import { findBoutique } from '../../../data/boutiques';
import { buildReceipt, downloadTextFile } from '../../../features/booking/utils/receipt';
import { useOrders } from '../../../store';
import { formatINR } from '../../../utils/format';
import { customerStage, orderTotal } from '../../../utils/orders';
import { AppButton, AppScreen, StickyFooter } from '../../components';
import { app } from '../../theme';
import { InfoBanner } from '../BookScreen/components/InfoBanner';
import { BookingActions, type BookingAction } from './components/BookingActions';
import { KeyValueRow } from './components/KeyValueRow';
import { OrderNotFound } from './components/OrderNotFound';
import { SuccessHero } from './components/SuccessHero';
import { VisitCodeCard } from './components/VisitCodeCard';

/** Booking confirmed (app: BookingConfirmedScreen). Booking is free — nothing is charged here. */
export function BookingConfirmedScreen() {
  const { orderId } = useParams<{ orderId: string }>();
  const { getOrder } = useOrders();
  const navigate = useNavigate();
  const { showSuccess, showError, showInfo } = useSnackbar();
  const order = getOrder(orderId);

  if (!order) return <OrderNotFound />;

  const boutique = findBoutique(order.boutiqueId);
  const boutiqueName = boutique?.name ?? 'your boutique';
  const visit = `${order.visit.date}, ${order.visit.time}`;
  // Free booking starts as a request; the hero switches to "Booking confirmed" once the boutique accepts.
  const awaiting = customerStage(order) === 'requested';

  const copy = (text: string, done: string) => {
    if (!navigator.clipboard) return showError('Copying isn’t supported in this browser');
    navigator.clipboard.writeText(text).then(
      () => showSuccess(done),
      () => showError('Couldn’t copy — please try again'),
    );
  };

  const share = () => {
    const text = `My ${boutiqueName} booking #${order.id} ${awaiting ? 'request is sent' : 'is confirmed'} · Home visit ${visit}`;
    if (navigator.share) {
      navigator.share({ text }).catch((e: unknown) => {
        if ((e as { name?: string })?.name !== 'AbortError') showError('Could not open share sheet');
      });
      return;
    }
    copy(text, 'Booking details copied');
  };

  const actions: BookingAction[] = [
    { key: 'share', label: 'Share', icon: 'send', onClick: share },
    {
      key: 'receipt',
      label: 'Details',
      ariaLabel: 'Download booking details',
      icon: 'download',
      onClick: () => {
        downloadTextFile(`booking-receipt-${order.id}.txt`, buildReceipt(order, boutique));
        showSuccess('Booking details saved');
      },
    },
    {
      key: 'calendar',
      label: 'Add to\ncalendar',
      ariaLabel: 'Add to calendar',
      icon: 'calendar',
      onClick: () => showSuccess(`Home visit added · ${visit}`),
    },
    { key: 'chat', label: 'Chat', icon: 'messageCircle', onClick: () => showInfo('Chat with the boutique is coming soon') },
  ];

  const rows = [
    { label: 'Order ID', value: `#${order.id}` },
    { label: 'Home visit', value: `${order.visit.date} · ${order.visit.time}` },
    { label: 'Estimated amount', value: formatINR(orderTotal(order)) },
    { label: 'Payment', value: 'After measurements' },
  ];

  return (
    <AppScreen
      constrain={false}
      padding="0 0 16px"
      footer={
        <StickyFooter>
          <AppButton onClick={() => navigate(paths.track(order.id), { replace: true })}>Track Order</AppButton>
        </StickyFooter>
      }
    >
      <SuccessHero
        title={awaiting ? 'Booking request sent' : 'Booking confirmed'}
        amount="Free"
        caption={
          awaiting ? `Waiting for ${boutiqueName} to accept — usually under 15 minutes` : `${boutiqueName} · tailor visits ${visit}`
        }
      />
      <InfoBanner
        tone="promo"
        icon="shieldCheck"
        className="fu d3"
        message="No payment now. The tailor takes your measurements at the visit, then you pay the final bill to start stitching."
      />
      <div style={{ maxWidth: app.maxWidth, margin: '0 auto' }}>
        <div className="fu d4" style={{ background: app.colors.surface, padding: '4px 16px', marginTop: 8 }}>
          {rows.map(row => (
            <KeyValueRow key={row.label} label={row.label} value={row.value} />
          ))}
        </div>
        <div className="fu d5" style={{ marginTop: 8 }}>
          <VisitCodeCard code={order.visit.code} onCopy={() => copy(order.visit.code, 'Visit code copied')} />
        </div>
        <div className="fu d6">
          <BookingActions actions={actions} />
        </div>
      </div>
    </AppScreen>
  );
}
