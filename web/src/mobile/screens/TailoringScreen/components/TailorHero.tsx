import { Icon } from '../../../../components/common';
import { v2Images } from '../../../assetsV2';
import { app } from '../../../theme';

const FADE = 'linear-gradient(90deg, transparent, #000 25%)';

/** Design 02 hero: pink card · serif "Book a Tailor" · subtitle · plum "Your Style Our Stitch ♡" · sewing-machine photo fading in from the left. */
export function TailorHero({ onCta, className }: { onCta: () => void; className?: string }) {
  return (
    <section
      aria-labelledby="tailor-hero-title"
      className={className}
      style={{
        position: 'relative',
        overflow: 'hidden',
        minHeight: 134,
        borderRadius: 16,
        background: app.brand.heroPink,
        border: `1px solid ${app.brand.cardBorder}`,
        boxShadow: app.brand.cardShadow,
      }}
    >
      <img
        src={v2Images.tailorBanner}
        alt="Sewing machine with silk fabric and a measuring tape"
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: '55%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: '70% 50%',
          display: 'block',
          WebkitMaskImage: FADE,
          maskImage: FADE,
        }}
      />
      <div style={{ position: 'relative', padding: '18px 0 16px 20px', maxWidth: '64%' }}>
        <h2
          id="tailor-hero-title"
          style={{ margin: 0, fontFamily: app.fonts.serif, fontWeight: 700, fontSize: 27, lineHeight: 1.1, letterSpacing: -0.3, color: app.brand.heading }}
        >
          Book a Tailor
        </h2>
        <p style={{ margin: '7px 0 0', fontFamily: app.fonts.sans, fontSize: 13.5, lineHeight: 1.25, color: app.brand.text }}>
          Get your designs stitched with expert tailors
        </p>
        <button
          type="button"
          onClick={onCta}
          className="press shine"
          style={{
            marginTop: 12,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            height: 31,
            padding: '0 12px 0 14px',
            border: 'none',
            borderRadius: 999,
            background: app.gradients.button,
            boxShadow: app.shadows.button,
            color: '#fff',
            fontFamily: app.fonts.sans,
            fontSize: 12.5,
            fontWeight: 600,
            whiteSpace: 'nowrap',
            cursor: 'pointer',
          }}
        >
          Your Style Our Stitch
          <Icon name="heart" size={16} color="#fff" strokeWidth={2} />
        </button>
      </div>
    </section>
  );
}
