import { Link } from 'react-router-dom';
import { Icon } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';

type Props = { title: string; subtitle: string; viewTo: string };

/** "My measurements · View" strip under the orders list (read-only — taken by the tailor). */
export function SavedMeasurementsRow({ title, subtitle, viewTo }: Props) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', background: app.colors.surface }}>
      <Icon name="ruler" size={24} color={app.colors.primary} strokeWidth={1.8} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <AppText size={14.5} weight="bold" lines={1}>
          {title}
        </AppText>
        <AppText size={12.5} color="textMuted" lines={1}>
          {subtitle}
        </AppText>
      </div>
      <Link
        to={viewTo}
        aria-label="View my measurements"
        className="press"
        style={{ padding: 10, margin: -10, fontFamily: app.fonts.sans, fontSize: 13, fontWeight: 700, color: app.colors.primary, textDecoration: 'none' }}
      >
        View
      </Link>
    </div>
  );
}
