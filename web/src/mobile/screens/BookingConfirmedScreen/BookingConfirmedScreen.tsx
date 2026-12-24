import { ADVANCE_PCT } from '../../../contract';
import { useNavigate, useParams } from 'react-router-dom';
import { useSnackbar } from '../../../components/feedback';
import { paths } from '../../../constants/routes';
import { findBoutique } from '../../../data/boutiques';
import { buildReceipt, downloadTextFile } from '../../../features/booking/utils/receipt';
import { useOrders } from '../../../store';
import { openInNewTab, orderChatHref, shareOrCopy } from '../../../utils/contact';
import { formatINR } from '../../../utils/format';
import { customerStage, orderTotal } from '../../../utils/orders';
import { AppHeader, AppScreen, StickyFooter } from '../../components';
import { PillButton } from '../../components/brand';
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

  const share = () =>
    shareOrCopy({
      title: `Booking #${order.id}`,
      text: `My ${boutiqueName} booking #${order.id} ${awaiting ? 'request is sent' : 'is confirmed'} · Home visit ${visit}`,
      onCopied: () => showSuccess('Booking details copied'),
      onError: showError,
    });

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
    {
      key: 'chat',
      label: 'Chat',
      ariaLabel: `Chat with ${boutiqueName} on WhatsApp`,
      icon: 'messageCircle',
      onClick: () => {
        openInNewTab(orderChatHref(order));
        showInfo(`Opening WhatsApp chat with ${boutiqueName}`);
      },
    },
  ];

  const rows = [
    { label: 'Order ID', value: `#${order.id}` },
    { label: 'Home visit', value: `${order.visit.date} · ${order.visit.time}` },
    { label: 'Visit address', value: order.visit.address },
    { label: 'Design', value: order.design },
    { label: 'Estimated amount', value: formatINR(orderTotal(order)) },
    { label: 'Payment', value: `${ADVANCE_PCT}% after measurements · rest at delivery` },
  ];

  return (
    <AppScreen
      header={<AppHeader />}
      padding="4px 0 20px"
      footer={
        <StickyFooter>
          <PillButton fullWidth size="lg" onClick={() => navigate(paths.track(order.id), { replace: true })} style={{ boxSizing: 'border-box' }}>
            Track Order
          </PillButton>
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
        style={{ margin: `12px ${app.brand.gutter}px 0` }}
        message={`No payment now. The tailor takes your measurements at the visit, then you pay ${ADVANCE_PCT}% to start stitching and the rest at delivery.`}
      />
      <div style={{ padding: `0 ${app.brand.gutter}px` }}>
        <div
          className="fu d4"
          style={{ marginTop: 12, padding: '6px 14px', borderRadius: 16, background: app.brand.lavenderCard, border: `1px solid ${app.brand.cardBorder}` }}
        >
          {rows.map(row => (
            <KeyValueRow key={row.label} label={row.label} value={row.value} />
          ))}
        </div>
        <div className="fu d5" style={{ marginTop: 12 }}>
          <VisitCodeCard code={order.visit.code} onCopy={() => copy(order.visit.code, 'Visit code copied')} />
        </div>
        <div className="fu d6">
          <BookingActions actions={actions} />
        </div>
      </div>
    </AppScreen>
  );
}
