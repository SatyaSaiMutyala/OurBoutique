import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon, RatingBadge, Tag } from '../../../components/common';
import { paths } from '../../../constants/routes';
import type { Boutique } from '../../../types/models';
import { colors } from '../../../theme/tokens';
import { formatINR } from '../../../utils/format';

type Props = {
  boutique: Boutique;
  /** Entrance delay class d1…d9. */
  delay?: number;
  /** Show the offer chip after the tags (Boutiques page). */
  showOffer?: boolean;
};

/** Boutique card (Home "Top-rated boutiques" + Boutiques list): photo · Fastrack · ♥ · rating · tags · View & Book. */
export function BoutiqueCard({ boutique: b, delay, showOffer }: Props) {
  const [saved, setSaved] = useState(false);
  return (
    <Link
      to={paths.boutique(b.id)}
      className={`card-h fu${delay ? ` d${delay}` : ''}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        borderRadius: 22,
        overflow: 'hidden',
        background: colors.white,
        border: `1px solid ${colors.border}`,
        color: colors.text,
      }}
    >
      <div className="zoom" style={{ position: 'relative', height: 210 }}>
        <img src={b.image} alt={b.name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        {b.fastrack && (
          <span style={{ position: 'absolute', top: 14, left: 14 }}>
            <Tag tone="violet" icon="zap">
              Fastrack
            </Tag>
          </span>
        )}
        <button
          type="button"
          aria-label={saved ? `Remove ${b.name} from saved` : `Save ${b.name}`}
          aria-pressed={saved}
          onClick={e => {
            e.preventDefault();
            e.stopPropagation();
            setSaved(v => !v);
          }}
          className="press"
          style={{
            position: 'absolute',
            right: 14,
            top: 14,
            width: 38,
            height: 38,
            borderRadius: '50%',
            border: 'none',
            cursor: 'pointer',
            background: 'rgba(255,255,255,0.92)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="heart" size={18} color={colors.heart} fill={saved ? colors.heart : 'none'} />
        </button>
      </div>
      <div style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <b style={{ fontSize: 18 }}>{b.name}</b>
          <RatingBadge value={b.rating} />
        </div>
        <span style={{ fontSize: 13.5, color: colors.textMuted }}>
          {b.reviewsLabel} reviews · {b.distanceKm.toFixed(1)} km · Blouse from {formatINR(b.priceFrom)}
        </span>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {b.tags.map(t => (
            <Tag key={t}>{t}</Tag>
          ))}
          {showOffer && b.offer && <Tag>{b.offer}</Tag>}
        </div>
        <span
          style={{
            marginTop: 'auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: 44,
            borderRadius: 12,
            border: `1.5px solid ${colors.primary}`,
            color: colors.primary,
            fontWeight: 700,
          }}
        >
          View &amp; Book
        </span>
      </div>
    </Link>
  );
}
