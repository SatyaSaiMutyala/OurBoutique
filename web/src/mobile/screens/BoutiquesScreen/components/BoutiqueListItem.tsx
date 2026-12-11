import { Link } from 'react-router-dom';
import { Icon } from '../../../../components/common';
import { paths } from '../../../../constants/routes';
import type { Boutique } from '../../../../types/models';
import { formatINR } from '../../../../utils/format';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { boutiquePhoto, boutiqueVisit } from '../boutiqueImages';

const VIOLET = '#5B45B0';

type Props = {
  boutique: Boutique;
  /** Hairline above the row (every row but the first one). */
  divider?: boolean;
  /** Service the "from ₹…" price refers to (design: "Blouse"). */
  serviceLabel?: string;
  className?: string;
};

/** Boutique row: photo with offer ribbon · name · rating & distance · price & visit · Fastrack tag. */
export function BoutiqueListItem({ boutique: b, divider, serviceLabel = 'Blouse', className }: Props) {
  return (
    <Link
      to={paths.boutique(b.id)}
      aria-label={`${b.name}, rated ${b.rating}`}
      className={className}
      style={{
        display: 'flex',
        gap: 14,
        padding: '14px 16px',
        background: app.colors.surface,
        borderTop: divider ? `1px solid ${app.colors.border}` : undefined,
        textDecoration: 'none',
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      <span style={{ position: 'relative', width: 84, height: 84, flex: '0 0 84px', borderRadius: 12, overflow: 'hidden' }}>
        <img src={boutiquePhoto(b)} alt="" style={{ width: 84, height: 84, objectFit: 'cover', display: 'block' }} />
        {b.offer ? (
          <span style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '3px 0', background: app.gradients.accent }}>
            <AppText as="span" size={10.5} weight="bold" color="white" align="center" style={{ display: 'block' }}>
              {b.offer.toUpperCase()}
            </AppText>
          </span>
        ) : null}
      </span>

      <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
        <AppText as="span" size={16} weight="bold" lines={1} style={{ display: 'block' }}>
          {b.name}
        </AppText>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              padding: '1px 6px',
              borderRadius: 6,
              background: app.colors.success,
            }}
          >
            <AppText as="span" size={12} weight="bold" color="white">
              {b.rating.toFixed(1)}
            </AppText>
            <Icon name="star" size={11} color="white" fill="white" strokeWidth={1} />
          </span>
          <AppText as="span" size={13} color="textBody" lines={1} style={{ flexShrink: 1 }}>
            {b.reviewsLabel} reviews · {b.distanceKm.toFixed(1)} km
          </AppText>
        </span>
        <AppText as="span" size={12.5} color="textMuted" lines={1} style={{ display: 'block' }}>
          {serviceLabel} from {formatINR(b.priceFrom)} · {boutiqueVisit(b)}
        </AppText>
        {b.fastrack ? (
          <span
            style={{
              alignSelf: 'flex-start',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              padding: '4px 9px',
              borderRadius: 20,
              background: app.colors.tintLavender,
            }}
          >
            <Icon name="zap" size={14} color={VIOLET} strokeWidth={2.2} />
            <AppText as="span" size={10.5} weight="bold" color={VIOLET}>
              Fastrack
            </AppText>
          </span>
        ) : null}
      </span>
    </Link>
  );
}
