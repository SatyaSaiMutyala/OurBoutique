import type { ReactNode } from 'react';
import { Icon, type IconName } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { iconTile, TONE_BG, TONE_ICON, type BrandTone } from '../ui';

export type InfoBannerProps = {
  message: ReactNode;
  title?: string;
  tone?: BrandTone;
  icon?: IconName;
  right?: ReactNode;
};

/** Soft tinted note card with a white icon tile ("Measured by…", "Issue with fit?"). */
export function InfoBanner({ message, title, tone = 'lavender', icon = 'info', right }: InfoBannerProps) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '12px 14px',
        borderRadius: 14,
        background: TONE_BG[tone],
        border: `1px solid ${app.brand.cardBorder}`,
      }}
    >
      <span aria-hidden style={iconTile(36, app.colors.white)}>
        <Icon name={icon} size={18} color={TONE_ICON[tone]} strokeWidth={2} />
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        {title ? (
          <AppText size={14.5} weight="bold" color={app.brand.text}>
            {title}
          </AppText>
        ) : null}
        <AppText size={13} lineHeight={18.5} color={app.brand.textMuted}>
          {message}
        </AppText>
      </div>
      {right}
    </div>
  );
}
