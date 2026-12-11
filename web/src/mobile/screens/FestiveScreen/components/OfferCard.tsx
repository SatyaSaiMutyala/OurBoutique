import { Link } from 'react-router-dom';
import { useSnackbar } from '../../../../components/feedback';
import type { FestiveOffer } from '../../../../data/campaign';
import { useBooking } from '../../../../store';
import { AppText } from '../../../components';
import { app } from '../../../theme';

/** Coupon card: photo · dashed divider · title · code chip · "Apply & book →" (saves the code for checkout). */
export function OfferCard({ offer: o, className }: { offer: FestiveOffer; className?: string }) {
  const { patch } = useBooking();
  const { showSuccess } = useSnackbar();
  return (
    <article
      className={className}
      style={{ display: 'flex', borderRadius: 16, overflow: 'hidden', background: app.colors.surface, border: `1px solid ${app.colors.border}` }}
    >
      <img src={o.image} alt="" style={{ width: '36%', minHeight: 150, objectFit: 'cover', objectPosition: 'top', display: 'block' }} />
      <div
        style={{
          flex: 1,
          minWidth: 0,
          padding: 14,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: 6,
          borderLeft: `2px dashed ${app.colors.border}`,
        }}
      >
        <AppText as="h3" family="serif" size={21} weight="bold" color="primaryDeep">
          {o.title}
        </AppText>
        <AppText size={13} color="textBody">
          {o.text}
        </AppText>
        <span style={{ padding: '4px 10px', borderRadius: 8, border: `1.5px dashed ${app.colors.accent}` }}>
          <AppText as="span" size={12} weight="bold" color="accentDark" letterSpacing={1}>
            {o.code}
          </AppText>
        </span>
        <Link
          to={o.to}
          aria-label={`Apply ${o.code} and book`}
          onClick={() => {
            patch({ couponCode: o.code });
            showSuccess(`${o.code} saved — it will be applied at checkout`);
          }}
          className="press"
          style={{ marginTop: 'auto', paddingTop: 4, fontFamily: app.fonts.sans, fontSize: 13, fontWeight: 700, color: app.colors.primary, textDecoration: 'none' }}
        >
          Apply &amp; book →
        </Link>
      </div>
    </article>
  );
}
