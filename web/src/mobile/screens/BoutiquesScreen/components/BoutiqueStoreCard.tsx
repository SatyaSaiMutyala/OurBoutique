import { Link } from 'react-router-dom';
import { paths } from '../../../../constants/routes';
import type { Boutique } from '../../../../types/models';
import { LocationLine, PillButton, RatingLine, TagChip } from '../../../components/brand';
import { app } from '../../../theme';
import { boutiquePhoto } from '../boutiqueImages';

/** Boutiques tab store card: photo (offer ribbon) · name · ★ rating · 📍 area & distance · tags · outline "Explore Store →". */
export function BoutiqueStoreCard({ boutique: b, className }: { boutique: Boutique; className?: string }) {
  const nameId = `store-${b.id}`;
  return (
    <article
      aria-labelledby={nameId}
      className={className}
      style={{
        display: 'flex',
        gap: 12,
        padding: 12,
        borderRadius: 16,
        background: app.brand.lavenderCard,
        border: `1px solid ${app.brand.cardBorder}`,
        boxShadow: app.brand.cardShadow,
        height: '100%',
        boxSizing: 'border-box',
      }}
    >
      <span style={{ position: 'relative', width: 96, flex: '0 0 96px', minHeight: 104, borderRadius: 12, overflow: 'hidden', background: app.brand.chipTile }}>
        <img src={boutiquePhoto(b)} alt="" loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        {b.offer ? (
          <span
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              padding: '3px 0',
              background: app.brand.magenta,
              color: '#fff',
              fontFamily: app.fonts.sans,
              fontSize: 10.5,
              fontWeight: 700,
              textAlign: 'center',
            }}
          >
            {b.offer.toUpperCase()}
          </span>
        ) : null}
      </span>
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
        <h2 id={nameId} style={{ margin: 0, fontFamily: app.fonts.sans, fontWeight: 700, fontSize: 16.5, lineHeight: 1.2, color: app.brand.heading }}>
          <Link to={paths.boutique(b.id)} style={{ color: 'inherit', textDecoration: 'none' }}>
            {b.name}
          </Link>
        </h2>
        <RatingLine rating={b.rating} reviews={b.reviewsLabel} size={13.5} />
        <LocationLine size={13}>{`${b.area} · ${b.distanceKm.toFixed(1)} km`}</LocationLine>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 2 }}>
          {b.fastrack ? <TagChip>⚡ Fastrack</TagChip> : null}
          {b.tags.map(t => (
            <TagChip key={t}>{t}</TagChip>
          ))}
        </div>
        <div style={{ marginTop: 'auto', paddingTop: 6 }}>
          <PillButton variant="outline" size="sm" to={paths.boutique(b.id)} ariaLabel={`Explore ${b.name} store`}>
            Explore Store
          </PillButton>
        </div>
      </div>
    </article>
  );
}
