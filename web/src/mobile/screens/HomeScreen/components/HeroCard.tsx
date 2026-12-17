import type { CSSProperties } from 'react';
import { v2Images } from '../../../assetsV2';
import { PillButton } from '../../../components/brand';
import { app } from '../../../theme';

/** Card height and how far the model's head rises above it (design 01/03: ~124px card, head ~44px above). */
const CARD_H = 142;
const OVERFLOW = 44;
const IMG_H = CARD_H + OVERFLOW;
/** hero-model.jpg is 397×410. */
const IMG_W = Math.round((IMG_H * 397) / 410);

const fade = 'linear-gradient(90deg, transparent, #000 25%)';

const layer: CSSProperties = {
  position: 'absolute',
  right: 0,
  bottom: 0,
  width: IMG_W,
  height: IMG_H,
  objectFit: 'cover',
  display: 'block',
  pointerEvents: 'none',
  maskImage: fade,
  WebkitMaskImage: fade,
};

export type HeroCardProps = {
  ctaLabel: string;
  ctaTo: string;
  /** "Book Tailor ⊙→" has the arrow in a ring; "Explore Now →" a plain arrow. */
  ringIcon?: boolean;
};

/**
 * Peach hero "Discover • Book • Shop / Your Complete Fashion Destination" with the model photo on the right.
 * The photo rises above the card into the logo bar (like the design): the part above the card is blended
 * with `multiply`, so its white crop disappears and the search / bag icons stay visible.
 */
export function HeroCard({ ctaLabel, ctaTo, ringIcon }: HeroCardProps) {
  return (
    // No z-index on the section: it must not isolate the multiply blend from the logo bar underneath.
    <section aria-label="Your complete fashion destination" style={{ position: 'relative', marginTop: 6 }}>
      <div
        aria-hidden
        className="fu"
        style={{
          position: 'relative',
          zIndex: 0,
          height: CARD_H,
          borderRadius: 14,
          background: app.brand.heroPeach,
          border: `1px solid #F6E1D6`,
          boxShadow: app.brand.cardShadow,
          boxSizing: 'border-box',
        }}
      />
      <div className="fu" style={{ position: 'absolute', zIndex: 2, top: 0, left: 0, padding: '15px 0 0 17px' }}>
        <p style={{ margin: 0, fontFamily: app.fonts.serif, fontStyle: 'italic', fontSize: 13.5, color: app.brand.text, whiteSpace: 'nowrap' }}>
          Discover <span style={{ color: app.brand.plum, margin: '0 3px' }}>•</span> Book{' '}
          <span style={{ color: app.brand.plum, margin: '0 3px' }}>•</span> Shop
        </p>
        <h2
          style={{
            margin: '4px 0 0',
            fontFamily: app.fonts.serif,
            fontWeight: 700,
            fontSize: 19.5,
            lineHeight: 1.12,
            letterSpacing: -0.2,
            color: app.brand.heading,
            whiteSpace: 'nowrap',
          }}
        >
          Your Complete
          <br />
          Fashion Destination
        </h2>
        <p style={{ margin: '5px 0 0', fontFamily: app.fonts.sans, fontSize: 12, color: app.brand.plum, whiteSpace: 'nowrap' }}>
          Tailoring | Dresses | Boutiques
        </p>
        <PillButton
          to={ctaTo}
          size="sm"
          ringIcon={ringIcon}
          style={{ marginTop: 9, height: 30, fontSize: 13.5, padding: '0 10px 0 16px', gap: 14 }}
        >
          {ctaLabel}
        </PillButton>
      </div>
      {/* In-card part of the photo: normal blend, clipped to the card (rounded bottom-right corner). */}
      <img
        src={v2Images.heroModel}
        alt="Smiling woman in a purple embroidered kurta"
        width={IMG_W}
        height={IMG_H}
        className="fu d1"
        style={{ ...layer, zIndex: 1, clipPath: `inset(${OVERFLOW}px 0 0 0 round 0 14px 14px 0)` }}
      />
      {/* Head above the card: white crop multiplied away over the white logo bar. */}
      <img
        src={v2Images.heroModel}
        alt=""
        aria-hidden
        width={IMG_W}
        height={IMG_H}
        className="fu d1"
        style={{ ...layer, zIndex: 1, mixBlendMode: 'multiply', clipPath: `inset(0 0 ${CARD_H}px 0)` }}
      />
    </section>
  );
}
