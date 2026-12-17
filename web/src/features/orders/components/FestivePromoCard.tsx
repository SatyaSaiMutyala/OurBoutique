import { Link } from 'react-router-dom';
import { images } from '../../../assets/images';
import { paths } from '../../../constants/routes';
import { brand, colors, fonts, gradients } from '../../../theme/tokens';

/** "Next: festive lehenga?" promo tile → Bridal & Festive. */
export function FestivePromoCard({ className = 'fu d3' }: { className?: string }) {
  return (
    <div
      className={className}
      style={{
        position: 'relative',
        borderRadius: 18,
        overflow: 'hidden',
        minHeight: 190,
        background: brand.promoLavender,
      }}
    >
      <img
        src={images.looks.goldMaggamBride}
        alt=""
        style={{ position: 'absolute', right: 0, top: 0, height: '100%', width: '45%', objectFit: 'cover', objectPosition: 'top' }}
      />
      <div style={{ position: 'relative', padding: 22, maxWidth: '60%' }}>
        <b style={{ fontFamily: fonts.heading, fontSize: 20, color: brand.heading }}>Next: festive lehenga?</b>
        <div style={{ fontSize: 13, color: colors.textBody, marginTop: 4 }}>Your tailor measures you at home — free.</div>
        <Link
          to={paths.festive}
          className="press"
          style={{
            display: 'inline-block',
            marginTop: 12,
            padding: '8px 16px',
            borderRadius: 999,
            background: gradients.primaryButton,
            color: colors.white,
            fontSize: 13,
            fontWeight: 700,
          }}
        >
          Explore
        </Link>
      </div>
    </div>
  );
}
