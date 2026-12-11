import { Link } from 'react-router-dom';
import { Icon } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';

/** Deep plum ink for text on the pink promo gradient (app colour `promoInk`). */
const PROMO_INK = '#3B0A23';
/** Promo gradient colour at the image edge — fades the photo in. */
const PROMO_EDGE = 'rgba(244,186,204,1)';

export type PromoBannerProps = {
  title: string;
  subtitle: string;
  ctaLabel: string;
  image: string;
  to: string;
  /** Photo width (app: 110 on phones, 160 on tablets). */
  imageWidth?: number;
};

/** Pink promo card ("Fastrack Stitching") with photo on the right, gradient CTA, page dots and a light sweep. */
export function PromoBanner({ title, subtitle, ctaLabel, image, to, imageWidth = 110 }: PromoBannerProps) {
  const height = 128;
  return (
    <div className="fu d3">
      <div
        className="shine"
        style={{ position: 'relative', height, marginTop: 8, overflow: 'hidden', background: app.gradients.promoPink }}
      >
        <img
          src={image}
          alt=""
          style={{ position: 'absolute', right: 0, top: 0, width: imageWidth, height, objectFit: 'cover', display: 'block' }}
        />
        <span
          aria-hidden
          style={{
            position: 'absolute',
            right: 0,
            top: 0,
            width: imageWidth,
            height,
            background: `linear-gradient(90deg, ${PROMO_EDGE} 0%, rgba(244,186,204,0) 35%)`,
          }}
        />
        <div style={{ position: 'relative', padding: 16, maxWidth: app.maxWidth, margin: '0 auto' }}>
          <AppText as="h2" family="serif" weight="semibold" size={20} color={PROMO_INK}>
            {title}
          </AppText>
          <AppText size={13.5} color={PROMO_INK}>
            {subtitle}
          </AppText>
          <Link
            to={to}
            aria-label={ctaLabel}
            className="press"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              marginTop: 10,
              padding: '7px 12px',
              borderRadius: 8,
              background: app.gradients.button,
              textDecoration: 'none',
            }}
          >
            <Icon name="zap" size={14} color="white" strokeWidth={2.2} />
            <AppText as="span" size={13} weight="bold" color="white">
              {ctaLabel}
            </AppText>
          </Link>
        </div>
        <span
          aria-hidden
          style={{ position: 'absolute', bottom: 8, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 4, pointerEvents: 'none' }}
        >
          {[0, 1, 2].map(i => (
            <span
              key={i}
              style={{
                width: i === 0 ? 16 : 4,
                height: 4,
                borderRadius: 2,
                background: i === 0 ? app.colors.white : 'rgba(255,255,255,0.6)',
              }}
            />
          ))}
        </span>
      </div>
    </div>
  );
}
