import { Link } from 'react-router-dom';
import { Icon } from '../../../../components/common';
import { paths } from '../../../../constants/routes';
import type { Boutique } from '../../../../types/models';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { boutiquePhoto } from '../../BoutiquesScreen/boutiqueImages';

/** Compact boutique card of the Home carousel (photo 96px · name · rating & distance). */
export function BoutiqueCard({ boutique: b, width = 150 }: { boutique: Boutique; width?: number }) {
  return (
    <Link
      to={paths.boutique(b.id)}
      aria-label={b.name}
      className="press"
      style={{
        flex: `0 0 ${width}px`,
        width,
        borderRadius: 14,
        overflow: 'hidden',
        border: `1px solid ${app.colors.border}`,
        background: app.colors.surface,
        textDecoration: 'none',
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      <img src={boutiquePhoto(b)} alt="" style={{ width, height: 96, objectFit: 'cover', display: 'block' }} />
      <div style={{ padding: '8px 10px' }}>
        <AppText size={14} weight="bold" lines={1}>
          {b.name}
        </AppText>
        <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <Icon name="star" size={12} color={app.colors.star} fill={app.colors.star} strokeWidth={1} />
          <AppText as="span" size={12} color="textMuted">
            {b.rating} · {b.distanceKm} km
          </AppText>
        </div>
      </div>
    </Link>
  );
}
