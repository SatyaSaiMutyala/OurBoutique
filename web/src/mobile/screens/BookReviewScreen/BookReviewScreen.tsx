import { Navigate, useNavigate } from 'react-router-dom';
import { paths } from '../../../constants/routes';
import { SPEED_OPTIONS } from '../../../data/booking';
import { visitAddress } from '../../../data/user';
import { useEmptyCartGuard } from '../../../features/booking/utils/useEmptyCartGuard';
import { useBooking } from '../../../store';
import { formatINR } from '../../../utils/format';
import { AppButton, AppHeader, AppScreen, AppText, StickyFooter } from '../../components';
import { app } from '../../theme';
import { InfoBanner } from '../BookScreen/components/InfoBanner';
import { Section } from '../BookScreen/components/Section';
import { bookStepPath } from '../BookScreen/components/steps';
import { BillSection } from './components/BillSection';
import { CouponSection } from './components/CouponSection';
import { DetailRow } from './components/DetailRow';

/**
 * `/book/review` on phones. The app confirms straight from "Schedule visit"; this app-styled
 * review screen covers the website's review route: items, people, design, visit, coupon and bill.
 * Booking is free — "Confirm booking" creates the request; payment happens after measurements.
 */
export function BookReviewScreen() {
  const { draft, summary, confirmBooking } = useBooking();
  const empty = useEmptyCartGuard();
  const navigate = useNavigate();
  const { boutique, cart, quote } = summary;

  if (empty) return <Navigate to={paths.boutique(boutique.id)} replace />;

  const speed = SPEED_OPTIONS.find(o => o.id === draft.speed) ?? SPEED_OPTIONS[0];

  const confirm = () => {
    const order = confirmBooking();
    navigate(paths.orderConfirmed(order.id), { replace: true });
  };

  const footer = (
    <StickyFooter caption={`Est. ${formatINR(quote.customerTotal)} · pay later`} value="Free">
      <AppButton onClick={confirm}>Confirm booking</AppButton>
    </StickyFooter>
  );

  return (
    <AppScreen
      header={<AppHeader title="Review booking" subtitle={`${boutique.name} · free booking`} backTo={bookStepPath('visit')} />}
      footer={footer}
      padding="0 0 16px"
    >
      <Section
        title="Items"
        actionLabel="Edit"
        actionAriaLabel="Edit items"
        actionTo={paths.boutique(boutique.id)}
        first
      >
        {cart.map(({ service, qty }) => (
          <div key={service.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '6px 0' }}>
            <img
              src={service.image}
              alt=""
              width={48}
              height={48}
              style={{ borderRadius: 12, objectFit: 'cover', flexShrink: 0, background: app.colors.tintPink }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <AppText size={15} weight="bold" lines={1}>
                {service.name}
              </AppText>
              <AppText size={12.5} color="textMuted">
                {formatINR(service.price)} × {qty}
              </AppText>
            </div>
            <AppText size={14.5} weight="bold">
              {formatINR(service.price * qty)}
            </AppText>
          </div>
        ))}
      </Section>

      <Section
        title="Measurements"
        actionLabel="Edit"
        actionAriaLabel="Edit measurements"
        actionTo={bookStepPath('measurements')}
        animateIndex={1}
      >
        <DetailRow
          icon="ruler"
          title={summary.peopleLabel}
          subtitle={`${draft.people.length} ${draft.people.length === 1 ? 'person' : 'people'} · tailor re-measures free at the visit`}
        />
      </Section>

      <Section title="Design" actionLabel="Edit" actionAriaLabel="Edit design" actionTo={bookStepPath('design')} animateIndex={2}>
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

      <Section title="Home visit" actionLabel="Edit" actionAriaLabel="Edit home visit" actionTo={bookStepPath('visit')} animateIndex={3}>
        <DetailRow icon="calendar" title={summary.visitLabel} subtitle={visitAddress} />
        <DetailRow icon={draft.speed === 'fastrack' ? 'zap' : 'clock'} title={speed.label} subtitle={speed.sub} />
      </Section>

      <CouponSection animateIndex={4} />
      <BillSection animateIndex={5} />

      <Section padded={false} animateIndex={6}>
        <InfoBanner
          tone="promo"
          icon="shieldCheck"
          message="Booking is free. Pay only after the tailor takes your measurements and shares the final bill."
        />
      </Section>
    </AppScreen>
  );
}
