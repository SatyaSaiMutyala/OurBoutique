import type { ReactNode } from 'react';
import { Icon, type IconName } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { orderColors } from '../tokens';

export type InfoBannerTone = 'promo' | 'tip' | 'amber' | 'peach';

type ToneStyle = {
  bg: string;
  fg: string;
  icon: IconName;
  iconColor: string;
  iconFill?: string;
  strokeWidth: number;
  weight: 'regular' | 'semibold';
};

const TONES: Record<InfoBannerTone, ToneStyle> = {
  promo: { bg: orderColors.promoTint, fg: orderColors.promoText, icon: 'tag', iconColor: app.colors.success, strokeWidth: 2, weight: 'semibold' },
  tip: {
    bg: orderColors.tipTint,
    fg: orderColors.tipText,
    icon: 'sparkle',
    iconColor: orderColors.purple,
    iconFill: orderColors.tintPurple,
    strokeWidth: 1.8,
    weight: 'regular',
  },
  amber: { bg: app.colors.warningTint, fg: app.colors.textBody, icon: 'truck', iconColor: app.colors.warning, strokeWidth: 2, weight: 'regular' },
  peach: { bg: orderColors.peachTint, fg: orderColors.peachText, icon: 'info', iconColor: app.colors.warning, strokeWidth: 2, weight: 'regular' },
};

export type InfoBannerProps = {
  message: string;
  /** Bold first line; puts the icon in a 44px white tile. */
  title?: string;
  tone?: InfoBannerTone;
  icon?: IconName;
  /** Icon tile drives side to side (delivery truck). */
  driving?: boolean;
  right?: ReactNode;
};

/** Full-bleed tinted information strip with a leading icon (the app's InfoBanner). */
export function InfoBanner({ message, title, tone = 'promo', icon, driving, right }: InfoBannerProps) {
  const t = TONES[tone];
  const glyph = <Icon name={icon ?? t.icon} size={title ? 24 : 18} color={t.iconColor} fill={t.iconFill} strokeWidth={t.strokeWidth} />;
  const leading = title ? (
    <span
      style={{
        width: 44,
        height: 44,
        flex: '0 0 44px',
        borderRadius: 12,
        background: app.colors.white,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {glyph}
    </span>
  ) : (
    glyph
  );

  return (
    <div
      style={{
        padding: `${title ? 14 : 11}px 16px`,
        background: t.bg,
        borderBottom: tone === 'amber' ? `1px solid ${orderColors.warningBorder}` : undefined,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: title ? 12 : 10, maxWidth: app.maxWidth, margin: '0 auto' }}>
        {driving ? <span className="drive" style={{ display: 'flex' }}>{leading}</span> : leading}
        <div style={{ flex: 1, minWidth: 0 }}>
          {title ? (
            <AppText size={16} weight="bold">
              {title}
            </AppText>
          ) : null}
          <AppText size={title ? 12.5 : 13} weight={title ? 'regular' : t.weight} color={t.fg}>
            {message}
          </AppText>
        </div>
        {right}
      </div>
    </div>
  );
}
