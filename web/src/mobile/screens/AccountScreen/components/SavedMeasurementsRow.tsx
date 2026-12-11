import { Link } from 'react-router-dom';
import { Icon } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';

type Props = { title: string; subtitle: string; editTo: string };

/** "Saved measurements · Edit" strip under the orders list. */
export function SavedMeasurementsRow({ title, subtitle, editTo }: Props) {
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
        to={editTo}
        aria-label="Edit saved measurements"
        className="press"
        style={{ padding: 10, margin: -10, fontFamily: app.fonts.sans, fontSize: 13, fontWeight: 700, color: app.colors.primary, textDecoration: 'none' }}
      >
        Edit
      </Link>
    </div>
  );
}
