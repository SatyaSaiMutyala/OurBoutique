import type { IconName } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { IconTile } from './IconTile';
import { buttonReset, serifTitle } from './tokens';

export type ReferralBannerProps = {
  title: string;
  subtitle?: string;
  icon?: IconName;
  actionLabel?: string;
  onClick?: () => void;
};

/** "Refer a friend, get ₹100" pink hero strip with a plum "Share" pill. */
export function ReferralBanner({ title, subtitle, icon = 'send', actionLabel = 'Share', onClick }: ReferralBannerProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${title}: ${actionLabel}`}
      className="press"
      style={{
        ...buttonReset,
        width: '100%',
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '14px',
        borderRadius: 16,
        background: app.brand.heroPink,
        border: `1px solid ${app.brand.cardBorder}`,
        boxShadow: app.brand.cardShadow,
      }}
    >
      <IconTile icon={icon} size={44} radius={12} iconSize={21} tint="#fff" />
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ ...serifTitle(16.5), display: 'block' }}>{title}</span>
        {subtitle ? (
          <AppText as="span" size={12.5} color={app.brand.textMuted} lines={1} style={{ display: 'block', marginTop: 2 }}>
            {subtitle}
          </AppText>
        ) : null}
      </span>
      <span
        style={{
          padding: '7px 14px',
          borderRadius: 999,
          background: app.gradients.button,
          boxShadow: app.shadows.button,
          color: '#fff',
          fontFamily: app.fonts.sans,
          fontSize: 13,
          fontWeight: 600,
          flexShrink: 0,
        }}
      >
        {actionLabel}
      </span>
    </button>
  );
}
