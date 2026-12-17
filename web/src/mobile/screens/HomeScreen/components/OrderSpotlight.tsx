import { Link } from 'react-router-dom';
import { Icon } from '../../../../components/common';
import { useAuth, useOrders } from '../../../../store';
import { customerStage } from '../../../../utils/orders';
import { app } from '../../../theme';
import { spotlightCopy, spotlightTo } from '../spotlight';

/**
 * Compact "your order" strip under the hero — only when the customer has to act or watch:
 * payment due after the home measurement, or out for delivery.
 */
export function OrderSpotlight() {
  const { spotlight } = useOrders();
  const { signedIn } = useAuth();
  // A personal order — never shown to signed-out visitors.
  if (!spotlight || !signedIn) return null;
  const stage = customerStage(spotlight);
  if (stage !== 'paymentDue' && stage !== 'outForDelivery') return null;
  const copy = spotlightCopy(spotlight);
  return (
    <Link
      to={spotlightTo(spotlight)}
      aria-label={`${copy.title}. ${copy.action}`}
      data-testid="order-spotlight"
      className="press fu d1"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        marginTop: 10,
        padding: '9px 10px 9px 12px',
        borderRadius: 14,
        background: app.brand.pinkCard,
        border: '1px solid #F5C9DF',
        textDecoration: 'none',
        color: app.brand.text,
      }}
    >
      <span
        aria-hidden
        style={{ width: 32, height: 32, flex: '0 0 32px', borderRadius: 16, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <Icon name={stage === 'paymentDue' ? 'wallet' : 'truck'} size={17} color={app.brand.plum} strokeWidth={1.9} />
      </span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: 'block', fontFamily: app.fonts.sans, fontSize: 11, color: app.brand.textMuted }}>Your tailoring order</span>
        <span
          style={{
            display: 'block',
            fontFamily: app.fonts.sans,
            fontSize: 13,
            fontWeight: 600,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {copy.title}
        </span>
      </span>
      <span
        aria-hidden
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 3,
          height: 28,
          padding: '0 12px',
          borderRadius: 999,
          background: app.gradients.button,
          color: '#fff',
          fontFamily: app.fonts.sans,
          fontSize: 12.5,
          fontWeight: 600,
        }}
      >
        {copy.action}
        <Icon name="arrowRight" size={14} color="#fff" strokeWidth={2.2} />
      </span>
    </Link>
  );
}
