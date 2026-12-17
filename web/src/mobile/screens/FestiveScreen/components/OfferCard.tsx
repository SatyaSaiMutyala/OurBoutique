import { Link } from 'react-router-dom';
import { Icon } from '../../../../components/common';
import { useSnackbar } from '../../../../components/feedback';
import type { FestiveOffer } from '../../../../data/campaign';
import { useBooking } from '../../../../store';
import { app } from '../../../theme';

/** Coupon card: photo · dashed divider · serif title · code chip · "Apply & book →" (saves the code for checkout). */
export function OfferCard({ offer: o, className }: { offer: FestiveOffer; className?: string }) {
  const { patch } = useBooking();
  const { showSuccess } = useSnackbar();
  return (
    <article
      className={className}
      style={{
        display: 'flex',
        borderRadius: 14,
        overflow: 'hidden',
        background: app.brand.lavenderCard,
        border: `1px solid ${app.brand.cardBorder}`,
        boxShadow: app.brand.cardShadow,
      }}
    >
      <img src={o.image} alt="" style={{ width: '34%', minHeight: 140, objectFit: 'cover', objectPosition: 'top', display: 'block' }} />
      <div
        style={{
          flex: 1,
          minWidth: 0,
          padding: '12px 14px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: 6,
          borderLeft: `2px dashed ${app.brand.cardBorder}`,
          fontFamily: app.fonts.sans,
        }}
      >
        <h3 style={{ margin: 0, fontFamily: app.fonts.serif, fontSize: 20, fontWeight: 700, color: app.brand.heading }}>{o.title}</h3>
        <p style={{ margin: 0, fontSize: 13, color: app.brand.textMuted }}>{o.text}</p>
        <span
          style={{
            padding: '3px 10px',
            borderRadius: 8,
            border: `1.5px dashed ${app.brand.magenta}`,
            background: '#fff',
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: 1,
            color: app.brand.tagText,
          }}
        >
          {o.code}
        </span>
        <Link
          to={o.to}
          aria-label={`Apply ${o.code} and book`}
          onClick={() => {
            patch({ couponCode: o.code });
            showSuccess(`${o.code} saved — it will be applied at checkout`);
          }}
          className="press"
          style={{
            marginTop: 'auto',
            paddingTop: 2,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            fontSize: 13.5,
            fontWeight: 600,
            color: app.brand.magenta,
            textDecoration: 'none',
          }}
        >
          Apply &amp; book
          <Icon name="arrowRight" size={16} color={app.brand.magenta} strokeWidth={2.2} />
        </Link>
      </div>
    </article>
  );
}
