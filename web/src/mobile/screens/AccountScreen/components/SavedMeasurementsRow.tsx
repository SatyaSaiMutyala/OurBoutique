import { Link } from 'react-router-dom';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { IconTile } from './IconTile';

type Props = { title: string; subtitle: string; viewTo: string };

/** "My measurements · View" lavender card under the orders list (read-only — taken by the tailor). */
export function SavedMeasurementsRow({ title, subtitle, viewTo }: Props) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '12px 14px',
        borderRadius: 16,
        background: app.brand.lavenderCard,
        border: `1px solid ${app.brand.cardBorder}`,
      }}
    >
      <IconTile icon="ruler" size={42} radius={12} iconSize={21} tint="#fff" />
      <div style={{ flex: 1, minWidth: 0 }}>
        <AppText size={14.5} weight="bold" color={app.brand.text} lines={1}>
          {title}
        </AppText>
        <AppText size={12.5} color={app.brand.textMuted} lines={1}>
          {subtitle}
        </AppText>
      </div>
      <Link
        to={viewTo}
        aria-label="View my measurements"
        className="press"
        style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: 10, margin: -10, fontFamily: app.fonts.sans, fontSize: 14, fontWeight: 600, color: app.brand.magenta, textDecoration: 'none' }}
      >
        View
      </Link>
    </div>
  );
}
