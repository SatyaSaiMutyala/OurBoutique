import { Link } from 'react-router-dom';
import { paths } from '../../../../constants/routes';
import type { Boutique } from '../../../../types/models';
import { LocationLine, PillButton, RatingLine, TagChip } from '../../../components/brand';
import { app } from '../../../theme';
import { tailorPhoto } from '../tailorData';
import { VerifiedLine } from './VerifiedLine';

type Props = {
  boutique: Boutique;
  /** Book Now: makes this the booking's boutique (the link then opens its services). */
  onSelect: () => void;
  /** Style picked on the category tiles — carried into the booking. */
  style?: string | null;
  /** Hairline above (every row but the first). */
  divider?: boolean;
  className?: string;
};

/** Design 02 tailor row: photo · name / ★ rating / 📍 area / 🛡 Verified Tailor / tags · plum "Book Now →". */
export function TailorRow({ boutique: b, onSelect, style, divider, className }: Props) {
  return (
    <article
      className={className}
      aria-labelledby={`tailor-${b.id}`}
      style={{
        display: 'flex',
        gap: 10,
        padding: '12px 0',
        borderTop: divider ? `1px solid ${app.brand.divider}` : undefined,
      }}
    >
      <img
        src={tailorPhoto(b)}
        alt={`Tailor at ${b.name}`}
        loading="lazy"
        style={{ width: 96, minHeight: 92, flex: '0 0 96px', alignSelf: 'stretch', borderRadius: 12, objectFit: 'cover', display: 'block', background: app.brand.chipTile }}
      />
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
          <h2 id={`tailor-${b.id}`} style={{ flex: 1, minWidth: 0, margin: '2px 0 0', fontFamily: app.fonts.sans, fontWeight: 700, fontSize: 17, lineHeight: 1.2, color: app.brand.heading }}>
            <Link to={paths.boutique(b.id)} style={{ color: 'inherit', textDecoration: 'none' }}>
              {b.name}
            </Link>
          </h2>
          <PillButton size="sm" to={paths.boutiqueServices(b.id, style)} onClick={onSelect} ariaLabel={`Book Now at ${b.name}`} style={{ flex: '0 0 auto', padding: '0 12px', fontSize: 13 }}>
            Book Now
          </PillButton>
        </div>
        <RatingLine rating={b.rating} reviews={b.reviewsLabel} size={14} />
        <LocationLine size={13.5}>{`${b.area}, Hyderabad`}</LocationLine>
        <VerifiedLine size={13.5} />
        {b.tags.length ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
            {b.tags.map(t => (
              <TagChip key={t}>{t}</TagChip>
            ))}
          </div>
        ) : null}
      </div>
    </article>
  );
}
