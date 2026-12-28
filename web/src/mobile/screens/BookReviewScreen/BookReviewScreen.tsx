import { useState } from 'react';
import { ADVANCE_PCT } from '../../../contract';
import { Navigate, useNavigate } from 'react-router-dom';
import { paths } from '../../../constants/routes';
import { MEASURED_AT_VISIT_NOTE, SPEED_OPTIONS } from '../../../data/booking';
import { useEmptyCartGuard } from '../../../features/booking/utils/useEmptyCartGuard';
import { useBooking } from '../../../store';
import { formatINR } from '../../../utils/format';
import { AppHeader, AppScreen, AppText, StickyFooter } from '../../components';
import { BrandStepper, PillButton, TAILOR_STEPS } from '../../components/brand';
import { app } from '../../theme';
import { InfoBanner } from '../BookScreen/components/InfoBanner';
import { Section } from '../BookScreen/components/Section';
import { bookStepPath } from '../BookScreen/components/steps';
import { BillSection } from './components/BillSection';
import { CouponSection } from './components/CouponSection';
import { DetailRow } from './components/DetailRow';

/**
 * `/book/review` on phones — last stop of the booking flow (after "Book Appointment"):
 * items, design, visit, coupon and the estimate (no platform fee).
 * Booking is free — "Confirm booking" creates the request; the tailor measures at the home visit
 * and payment happens after that.
 */
export function BookReviewScreen() {
  const { draft, summary, confirmBooking } = useBooking();
  const empty = useEmptyCartGuard();
  const navigate = useNavigate();
  const { boutique, cart, quote } = summary;
  const [sending, setSending] = useState(false);

  if (empty) return <Navigate to={paths.boutiqueServices(boutique.id)} replace />;

  const speed = SPEED_OPTIONS.find(o => o.id === draft.speed) ?? SPEED_OPTIONS[0];

  const confirm = async () => {
    if (sending) return;
    setSending(true);
    const order = await confirmBooking();
    if (order) navigate(paths.orderConfirmed(order.id), { replace: true });
    else setSending(false);
  };

  const footer = (
    <StickyFooter caption={`Est. ${formatINR(quote.customerTotal)} · ${ADVANCE_PCT}% after measurements`} value="Free">
      <PillButton fullWidth size="lg" icon="check" onClick={() => void confirm()} disabled={sending} style={{ boxSizing: 'border-box' }}>
        {sending ? 'Confirming…' : 'Confirm booking'}
      </PillButton>
    </StickyFooter>
  );

  return (
    <AppScreen
      header={<AppHeader title="Review Booking" subtitle={`${boutique.name} · free booking`} backTo={bookStepPath('visit')} />}
      footer={footer}
      padding="0 0 20px"
    >
      <div className="fu" style={{ margin: '2px 20px 12px' }}>
        <BrandStepper steps={TAILOR_STEPS} active={2} />
      </div>
      <Section
        title="Items"
        actionLabel="Edit"
        actionAriaLabel="Edit items"
        actionTo={paths.boutiqueServices(boutique.id)}
        first
      >
        {cart.map(({ service, qty }) => (
          <div key={service.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '6px 0' }}>
            <img
              src={service.image}
              alt=""
              width={48}
              height={48}
              style={{ borderRadius: 12, objectFit: 'cover', flexShrink: 0, background: app.brand.chipTile }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <AppText size={15} weight="bold" color={app.brand.heading} lines={1}>
                {service.name}
              </AppText>
              <AppText size={12.5} color={app.brand.textMuted}>
                {formatINR(service.price)} × {qty}
              </AppText>
            </div>
            <AppText size={14.5} weight="bold">
              {formatINR(service.price * qty)}
            </AppText>
          </div>
        ))}
      </Section>

      <Section title="Design" actionLabel="Edit" actionAriaLabel="Edit design" actionTo={bookStepPath('design')} animateIndex={1}>
        <DetailRow
          leading={
            summary.referenceImage ? (
              <img
                src={summary.referenceImage}
                alt="Reference photo"
                width={40}
                height={48}
                style={{ borderRadius: 10, objectFit: 'cover', flexShrink: 0 }}
              />
            ) : undefined
          }
          icon="scissors"
          title={summary.designLabel}
          subtitle={draft.instructions.trim() || 'No instructions for the tailor'}
        />
      </Section>

      <Section title="Home visit" actionLabel="Edit" actionAriaLabel="Edit home visit" actionTo={bookStepPath('visit')} animateIndex={2}>
        <DetailRow icon="calendar" title={summary.visitLabel} subtitle={summary.visitAddress} />
        <DetailRow icon={draft.speed === 'fastrack' ? 'zap' : 'clock'} title={speed.label} subtitle={speed.sub} />
        <DetailRow icon="ruler" title="Measurements" subtitle={MEASURED_AT_VISIT_NOTE} />
      </Section>

      <CouponSection animateIndex={3} />
      <BillSection animateIndex={4} />

      <InfoBanner
        tone="promo"
        icon="shieldCheck"
        className="fu d5"
        style={{ margin: `12px ${app.brand.gutter}px 0` }}
        message={`Booking is free. Your tailor measures you at the home visit and shares the final bill — pay ${ADVANCE_PCT}% then, the rest at delivery.`}
      />
    </AppScreen>
  );
}
