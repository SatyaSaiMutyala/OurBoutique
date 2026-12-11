import { Link } from 'react-router-dom';
import { Icon } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';

type Props = { title: string; subtitle: string; to: string };

/** Pink reward strip: gift · "You won a scratch card!" · View. */
export function ScratchCardBanner({ title, subtitle, to }: Props) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', background: app.gradients.rewardPink }}>
      <Icon name="gift" size={30} color={app.colors.primary} fill={app.colors.white} strokeWidth={1.6} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <AppText size={15} weight="bold">
          {title}
        </AppText>
        <AppText size={12.5} color="textBody">
          {subtitle}
        </AppText>
      </div>
      <Link to={to} aria-label="View scratch card" className="press" style={{ textDecoration: 'none', padding: 4 }}>
        <AppText as="span" size={13} weight="bold" color="primary">
          View
        </AppText>
      </Link>
    </div>
  );
}
