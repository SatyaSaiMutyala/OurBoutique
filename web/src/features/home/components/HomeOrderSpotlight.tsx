import { PillButton } from '../../../components/brand';
import { Icon } from '../../../components/common';
import { spotlightCopy, spotlightTo } from '../../../mobile/screens/HomeScreen/spotlight';
import { useAuth, useOrders } from '../../../store';
import { brand, colors } from '../../../theme/tokens';
import { customerStage } from '../../../utils/orders';

/**
 * "Your tailoring order" strip under the hero (same rule as the phone home): only when the
 * customer has to act or watch — payment due after the home measurement, or out for delivery.
 */
export function HomeOrderSpotlight() {
  const { spotlight } = useOrders();
  const { signedIn } = useAuth();
  // A personal order — never shown to signed-out visitors.
  if (!spotlight || !signedIn) return null;
  const stage = customerStage(spotlight);
  if (stage !== 'paymentDue' && stage !== 'outForDelivery') return null;
  const copy = spotlightCopy(spotlight);
  return (
    <section
      aria-label="Your tailoring order"
      data-testid="order-spotlight"
      className="fu d1"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 18,
        marginTop: 24,
        padding: '16px 18px 16px 20px',
        borderRadius: 20,
        background: brand.pinkCard,
        border: '1px solid #F5C9DF',
        boxShadow: brand.cardShadow,
      }}
    >
      <span
        aria-hidden
        style={{ width: 48, height: 48, flex: '0 0 48px', borderRadius: 24, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <Icon name={stage === 'paymentDue' ? 'wallet' : 'truck'} size={24} color={brand.plum} strokeWidth={1.9} />
      </span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: 'block', fontSize: 13.5, color: colors.textMuted }}>Your tailoring order</span>
        <span style={{ display: 'block', marginTop: 2, fontSize: 18, fontWeight: 700, color: brand.heading }}>{copy.title}</span>
      </span>
      <PillButton to={spotlightTo(spotlight)} ariaLabel={`${copy.action} order #${spotlight.id}`}>
        {copy.action}
      </PillButton>
    </section>
  );
}
