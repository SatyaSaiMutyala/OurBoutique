import { useParams } from 'react-router-dom';
import { Button, Card, Icon } from '../../components/common';
import { useSnackbar } from '../../components/feedback';
import { paths } from '../../constants/routes';
import { findBoutique } from '../../data/boutiques';
import { ConfirmedHero } from '../../features/booking/components/ConfirmedHero';
import { ConfirmedTips } from '../../features/booking/components/ConfirmedTips';
import { buildReceipt, downloadTextFile } from '../../features/booking/utils/receipt';
import { useAuth, useOrders } from '../../store';
import { brand, colors, fonts } from '../../theme/tokens';
import { openInNewTab, orderChatHref } from '../../utils/contact';

function OrderNotFound() {
  return (
    <section className="wrap" style={{ paddingTop: 50, paddingBottom: 80 }}>
      <Card
        className="fu"
        sx={{ maxWidth: 520, mx: 'auto', p: { xs: 3, sm: 5 }, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5, textAlign: 'center' }}
      >
        <span
          style={{
            width: 64,
            height: 64,
            borderRadius: 18,
            background: colors.tintPink,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="search" size={30} strokeWidth={1.8} />
        </span>
        <h1 style={{ margin: 0, fontFamily: fonts.heading, fontSize: 28, fontWeight: 700, color: brand.heading }}>Order not found</h1>
        <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: colors.textBody }}>
          We couldn’t find this booking. It may belong to another account — your bookings are listed under My orders.
        </p>
        <Button to={paths.account('orders')} endIcon="chevronRight" style={{ marginTop: 8 }}>
          Go to my orders
        </Button>
      </Card>
    </section>
  );
}

/** Booking confirmed (design 07): celebration hero, visit code and what happens next. */
export function OrderConfirmed() {
  const { orderId } = useParams<{ orderId: string }>();
  const { getOrder } = useOrders();
  const { user } = useAuth();
  const { showSuccess, showError, showInfo } = useSnackbar();
  const order = getOrder(orderId);

  if (!order) return <OrderNotFound />;
  const boutique = findBoutique(order.boutiqueId);

  const copyCode = () => {
    if (!navigator.clipboard) return showError('Copying isn’t supported in this browser');
    navigator.clipboard.writeText(order.visit.code).then(
      () => showSuccess(`Visit code ${order.visit.code} copied`),
      () => showError('Couldn’t copy the visit code'),
    );
  };

  const downloadReceipt = () => {
    downloadTextFile(`booking-receipt-${order.id}.txt`, buildReceipt(order, boutique));
    showSuccess('Receipt downloaded');
  };

  return (
    <>
      <ConfirmedHero
        order={order}
        boutiqueName={boutique?.name ?? 'your boutique'}
        userName={user.name}
        onDownloadReceipt={downloadReceipt}
        onCopyCode={copyCode}
        onChat={() => {
          openInNewTab(orderChatHref(order));
          showInfo(`Opening WhatsApp chat with ${boutique?.name ?? 'your boutique'}`);
        }}
      />
      <ConfirmedTips order={order} />
    </>
  );
}
