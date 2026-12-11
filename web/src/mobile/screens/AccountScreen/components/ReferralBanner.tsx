import type { IconName } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { MenuRow } from './MenuRow';

export type ReferralBannerProps = {
  title: string;
  subtitle?: string;
  icon?: IconName;
  actionLabel?: string;
  onClick?: () => void;
};

/** "Refer a friend, get ₹100" strip with a solid "Share" pill. */
export function ReferralBanner({ title, subtitle, icon = 'send', actionLabel = 'Share', onClick }: ReferralBannerProps) {
  return (
    <div style={{ background: app.colors.surface, padding: '14px 16px' }}>
      <MenuRow
        title={title}
        subtitle={subtitle}
        icon={icon}
        onClick={onClick}
        padded={false}
        ariaLabel={`${title}: ${actionLabel}`}
        trailing={
          <span style={{ padding: '4px 9px', borderRadius: 20, background: app.colors.primary, flexShrink: 0 }}>
            <AppText as="span" size={12} weight="bold" color="white">
              {actionLabel}
            </AppText>
          </span>
        }
      />
    </div>
  );
}
