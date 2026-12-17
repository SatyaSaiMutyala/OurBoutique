import { Icon } from '../../../../components/common';
import { paths } from '../../../../constants/routes';
import { v2Images } from '../../../assetsV2';
import { PillButton } from '../../../components/brand';
import { app } from '../../../theme';

const fade = 'linear-gradient(90deg, transparent, #000 25%)';

/** Lavender "Want a Custom Dress or Blouse?" card with the mannequin (design 01 has the "✂ Tailoring" chip, 03 not). */
export function CustomPromo({ showTag }: { showTag?: boolean }) {
  return (
    <section
      aria-labelledby="custom-promo-title"
      className="fu d3"
      style={{
        position: 'relative',
        overflow: 'hidden',
        marginTop: 22,
        minHeight: showTag ? 128 : 118,
        padding: showTag ? '8px 14px 13px' : '14px 14px 13px',
        borderRadius: 14,
        background: app.brand.promoLavender,
        border: `1px solid ${app.brand.cardBorder}`,
        boxShadow: app.brand.cardShadow,
        boxSizing: 'border-box',
      }}
    >
      <img
        src={v2Images.promoMannequin}
        alt="Embroidered purple blouse with a red saree on a mannequin"
        style={{
          position: 'absolute',
          right: 0,
          bottom: 0,
          height: '100%',
          width: '40%',
          objectFit: 'cover',
          objectPosition: 'left center',
          display: 'block',
          maskImage: fade,
          WebkitMaskImage: fade,
        }}
      />
      <div style={{ position: 'relative' }}>
        {showTag && (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              height: 22,
              padding: '0 9px 0 6px',
              borderRadius: 7,
              background: app.brand.tagBg,
              fontFamily: app.fonts.sans,
              fontSize: 11.5,
              color: app.brand.text,
            }}
          >
            <Icon name="scissors" size={14} color={app.brand.plum} strokeWidth={1.8} />
            Tailoring
          </span>
        )}
        <h2
          id="custom-promo-title"
          style={{
            margin: showTag ? '5px 0 0' : 0,
            fontFamily: app.fonts.serif,
            fontWeight: 700,
            fontSize: 17,
            lineHeight: 1.2,
            letterSpacing: -0.2,
            color: app.brand.heading,
          }}
        >
          Want a Custom Dress or Blouse?
        </h2>
        <p style={{ margin: '4px 0 0', fontFamily: app.fonts.sans, fontSize: 12, lineHeight: 1.35, color: app.brand.text, maxWidth: '62%' }}>
          Share your design or style, and get it stitched by our boutique partners.
        </p>
        <PillButton to={paths.tailoring} size="sm" style={{ marginTop: 9, height: 30, fontSize: 13.5, padding: '0 14px 0 16px' }}>
          Upload Design
        </PillButton>
      </div>
    </section>
  );
}
