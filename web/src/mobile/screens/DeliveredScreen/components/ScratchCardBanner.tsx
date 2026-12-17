import { Link } from 'react-router-dom';
import { Icon } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { iconTile } from '../../TrackOrderScreen/ui';

type Props = { title: string; subtitle: string; to: string };

/** Lavender reward card: gift tile · "You won a scratch card!" · View →. */
export function ScratchCardBanner({ title, subtitle, to }: Props) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '12px 14px',
        borderRadius: 16,
        background: app.brand.promoLavender,
        border: `1px solid ${app.brand.cardBorder}`,
      }}
    >
      <span aria-hidden className="bob" style={iconTile(44, app.colors.white)}>
        <Icon name="gift" size={24} color={app.brand.magenta} strokeWidth={1.8} />
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <AppText family="serif" size={16.5} weight="bold" color={app.brand.heading}>
          {title}
        </AppText>
        <AppText size={12.5} color={app.brand.textMuted}>
          {subtitle}
        </AppText>
      </div>
      <Link
        to={to}
        aria-label="View scratch card"
        className="press"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
          textDecoration: 'none',
          padding: 4,
          color: app.brand.magenta,
          fontFamily: app.fonts.sans,
          fontSize: 14,
          fontWeight: 600,
        }}
      >
        View
        <Icon name="arrowRight" size={16} color={app.brand.magenta} strokeWidth={2.2} />
      </Link>
    </div>
  );
}
