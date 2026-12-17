import { Link } from 'react-router-dom';
import { LocationLine, PillButton, RatingLine, TagChip, rs } from '../../../components/brand';
import { Icon } from '../../../components/common';
import { paths } from '../../../constants/routes';
import { VerifiedLine } from '../../../mobile/screens/TailoringScreen/components/VerifiedLine';
import { tailorPhoto } from '../../../mobile/screens/TailoringScreen/tailorData';
import type { Boutique } from '../../../types/models';
import { brand, colors } from '../../../theme/tokens';

type Props = {
  boutique: Boutique;
  /** Book Now: makes this the booking's boutique (the link then opens its services). */
  onSelect: () => void;
  /** Style picked on the category tiles — carried into the booking. */
  style?: string | null;
};

const badge = (bg: string, fg: string) =>
  ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: 4,
    height: 26,
    padding: '0 10px',
    borderRadius: 999,
    background: bg,
    color: fg,
    fontSize: 12.5,
    fontWeight: 700,
  }) as const;

/** Design 02 tailor card at desktop scale: photo · name · ★ rating · 📍 area · 🛡 Verified · tags · "Starting from" · Book Now. */
export function TailorCard({ boutique: b, onSelect, style }: Props) {
  return (
    <article
      aria-labelledby={`tailor-${b.id}`}
      className="card-h"
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 20,
        overflow: 'hidden',
        background: '#fff',
        border: `1px solid ${brand.cardBorder}`,
        boxShadow: brand.cardShadow,
      }}
    >
      <div style={{ position: 'relative' }}>
        <img
          src={tailorPhoto(b)}
          alt={`Tailor at ${b.name}`}
          loading="lazy"
          style={{ width: '100%', aspectRatio: '4 / 3', objectFit: 'cover', display: 'block', background: brand.chipTile }}
        />
        <div style={{ position: 'absolute', top: 12, left: 12, right: 12, display: 'flex', justifyContent: 'space-between', gap: 8 }}>
          {b.fastrack ? (
            <span style={badge('rgba(255,255,255,0.94)', brand.plum)}>
              <Icon name="zap" size={14} color={brand.plum} strokeWidth={2} />
              Fastrack 24 hrs
            </span>
          ) : (
            <span />
          )}
          {b.offer ? <span style={badge(brand.badge, '#fff')}>{b.offer}</span> : null}
        </div>
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, padding: '16px 18px 18px' }}>
        <h3 id={`tailor-${b.id}`} style={{ margin: 0, fontSize: 19, fontWeight: 700, lineHeight: 1.25, color: brand.heading }}>
          <Link to={paths.boutique(b.id)} style={{ color: 'inherit', textDecoration: 'none' }}>
            {b.name}
          </Link>
        </h3>
        <RatingLine rating={b.rating} reviews={b.reviewsLabel} size={14.5} />
        <LocationLine size={14}>{`${b.area}, Hyderabad · ${b.distanceKm} km`}</LocationLine>
        <VerifiedLine size={14} />
        {b.tags.length ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
            {b.tags.map(t => (
              <TagChip key={t}>{t}</TagChip>
            ))}
          </div>
        ) : null}
        <div
          style={{
            marginTop: 'auto',
            paddingTop: 14,
            borderTop: `1px solid ${brand.divider}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <span style={{ lineHeight: 1.2 }}>
            <span style={{ display: 'block', fontSize: 12.5, color: colors.textMuted }}>Starting from</span>
            <b style={{ fontSize: 18, color: colors.text }}>{rs(b.priceFrom)}</b>
          </span>
          <PillButton to={paths.boutiqueServices(b.id, style)} onClick={onSelect} ariaLabel={`Book Now at ${b.name}`} size="sm" style={{ height: 40, padding: '0 16px', fontSize: 14.5 }}>
            Book Now
          </PillButton>
        </div>
      </div>
    </article>
  );
}
