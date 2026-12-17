import { Box } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button, Icon } from '../../components/common';
import { SUPPORT } from '../../data/account';
import { openInNewTab } from '../../utils/contact';
import { useSnackbar } from '../../components/feedback';
import { Breadcrumbs, GridContainer, GridItem } from '../../components/layout';
import { paths } from '../../constants/routes';
import { findBoutique } from '../../data/boutiques';
import { PAYMENT_METHODS, type PaymentMethod } from '../../data/payments';
import { OrderNotice } from '../../features/orders/components/OrderNotice';
import { PaymentHeader } from '../../features/orders/components/PaymentHeader';
import { PaymentMethodDetail } from '../../features/orders/components/PaymentMethodDetail';
import { PaymentMethodList } from '../../features/orders/components/PaymentMethodList';
import { PaymentSummaryCard } from '../../features/orders/components/PaymentSummaryCard';
import { PayProgress } from '../../features/orders/components/PayProgress';
import { SupportChatCard } from '../../features/orders/components/SupportChatCard';
import { srOnly } from '../../features/orders/utils/a11y';
import { orderCrumbs } from '../../features/orders/utils/crumbs';
import { paymentDetailsError } from '../../features/orders/utils/payment';
import { useOrders } from '../../store';
import { brand, colors } from '../../theme/tokens';
import type { Order } from '../../types/models';
import { formatINR } from '../../utils/format';
import { customerStage, orderStatusLabel, orderTotal } from '../../utils/orders';

/** Simulated gateway round-trip. */
const PROCESSING_MS = 1200;
const LIST_HEADING_ID = 'payment-methods-heading';

function PaymentForm({ order }: { order: Order }) {
  const navigate = useNavigate();
  const { payOrder } = useOrders();
  const { show, showError, showSuccess } = useSnackbar();

  const [methodId, setMethodId] = useState<PaymentMethod['id']>(PAYMENT_METHODS[0].id);
  const [vpas, setVpas] = useState<Partial<Record<PaymentMethod['id'], string>>>({});
  const [cvv, setCvv] = useState('');
  const [bank, setBank] = useState('');
  const [processing, setProcessing] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const method = PAYMENT_METHODS.find(m => m.id === methodId) ?? PAYMENT_METHODS[0];
  const vpaOf = (m: PaymentMethod) => vpas[m.id] ?? m.sub;
  const boutique = findBoutique(order.boutiqueId);
  const total = formatINR(orderTotal(order));

  const pay = () => {
    if (processing) return;
    const error = paymentDetailsError(method, { upiId: vpaOf(method), cvv, bank });
    if (error) {
      showError(error);
      return;
    }
    setProcessing(true);
    timer.current = window.setTimeout(() => {
      if (!payOrder(order.id, method.label)) {
        setProcessing(false);
        showError(`Order #${order.id} can’t be paid right now — it isn’t waiting for payment.`);
        return;
      }
      showSuccess(`Paid ${total} · stitching has started`);
      navigate(paths.track(order.id), { replace: true });
    }, PROCESSING_MS);
  };

  return (
    <>
      <Breadcrumbs items={orderCrumbs(order.id, 'Payment')} />
      <Box component="section" className="wrap" sx={{ pt: '18px' }}>
        <PayProgress />
      </Box>
      <Box component="section" className="wrap" sx={{ pt: 3, pb: { xs: 7, md: 10 } }}>
        <GridContainer spacing={{ xs: 2.75, md: 3.75 }}>
          <GridItem size={{ xs: 12, md: 7, lg: 8 }} sx={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <PaymentHeader boutiqueName={boutique?.name ?? 'your boutique'} amount={total} measuredOn={order.measuredOn} />

            <Box
              className="fu d1"
              sx={{ background: colors.white, border: `1px solid ${brand.cardBorder}`, borderRadius: '18px', overflow: 'hidden' }}
            >
              <Box sx={{ p: { xs: '16px 18px', sm: '18px 22px' }, borderBottom: `1px solid ${brand.cardBorder}` }}>
                <b id={LIST_HEADING_ID} style={{ fontSize: 20 }}>
                  Choose payment method
                </b>
              </Box>
              <PaymentMethodList
                methods={PAYMENT_METHODS}
                selectedId={methodId}
                onSelect={id => !processing && setMethodId(id)}
                subFor={m => (m.kind === 'upi' ? vpaOf(m) : m.sub)}
                labelledBy={LIST_HEADING_ID}
                detail={
                  <PaymentMethodDetail
                    method={method}
                    vpa={vpaOf(method)}
                    onVpaChange={vpa => setVpas(v => ({ ...v, [method.id]: vpa }))}
                    cvv={cvv}
                    onCvvChange={setCvv}
                    bank={bank}
                    onBankChange={setBank}
                  />
                }
              />
              <Box sx={{ p: { xs: '18px', sm: '20px 22px' }, display: 'flex', flexWrap: 'wrap', gap: '14px', alignItems: 'center' }}>
                <div style={{ flex: '1 1 200px', fontSize: 13, color: colors.textMuted }}>
                  By paying you agree to the boutique’s alteration policy.
                </div>
                <Button
                  variant="purple"
                  size="xl"
                  shine={!processing}
                  onClick={pay}
                  disabled={processing}
                  style={{
                    flex: '1 1 260px',
                    borderRadius: 14,
                    fontSize: 17,
                    padding: '0 16px',
                    whiteSpace: 'normal',
                    textAlign: 'center',
                    lineHeight: 1.2,
                    opacity: 1,
                    cursor: processing ? 'progress' : 'pointer',
                  }}
                >
                  {processing ? (
                    <>
                      <Icon name="loader" size={18} color={colors.white} className="spin" />
                      Processing payment…
                    </>
                  ) : (
                    <>
                      <Icon name="lock" size={18} color={colors.white} strokeWidth={2.2} />
                      Pay {total} with {method.shortName}
                    </>
                  )}
                </Button>
                <span role="status" style={srOnly}>
                  {processing ? `Processing payment of ${total}` : ''}
                </span>
              </Box>
            </Box>

            <SupportChatCard
              onChat={() => {
                openInNewTab(SUPPORT.whatsapp);
                show('Opening WhatsApp chat with Meera', 'info');
              }}
            />
          </GridItem>

          <GridItem component="aside" size={{ xs: 12, md: 5, lg: 4 }} sx={{ minWidth: 0, alignSelf: 'flex-start' }}>
            <PaymentSummaryCard order={order} boutique={boutique} processing={processing} onPay={pay} />
          </GridItem>
        </GridContainer>
      </Box>
    </>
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

/** Pay the final bill after the tailor's home visit (new page in the 06-checkout visual style). */
export function Payment() {
  const { orderId } = useParams();
  const { getOrder } = useOrders();
  const order = getOrder(orderId);

  if (!order) {
    return (
      <OrderNotice
        crumbs={orderCrumbs(undefined)}
        icon="search"
        title="Order not found"
        action={{ label: 'Go to my orders', to: paths.account('orders') }}
      >
        We couldn’t find order {orderId ? <b>#{orderId}</b> : 'this order'}, so there’s nothing to pay here.
      </OrderNotice>
    );
  }

  if (order.status !== 'awaitingPayment') {
    return (
      <OrderNotice
        crumbs={orderCrumbs(order.id, 'Payment')}
        icon="wallet"
        title="Nothing to pay right now"
        action={{ label: 'Track this order', to: paths.track(order.id) }}
      >
        Order <b>#{order.id}</b> · {orderStatusLabel(order)}.
        <br />
        {nothingToPayReason(order)}
      </OrderNotice>
    );
  }

  return <PaymentForm order={order} />;
}
