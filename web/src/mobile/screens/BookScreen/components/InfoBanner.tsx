import type { CSSProperties } from 'react';
import type { IconName } from '../../../../components/common';
import { Icon } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';

type Tone = 'promo' | 'tip';

const TONES = {
  /** Pink card — "Booking is free…". */
  promo: { bg: app.brand.pinkCard, border: '#F6CDE2', fg: app.brand.plum, icon: 'tag', iconColor: app.brand.magenta, fill: undefined, stroke: 2, weight: 'semibold' },
  /** Lavender hint — "Your tailor measures you at the home visit…". */
  tip: { bg: '#F5ECFB', border: '#EADCF4', fg: app.brand.heading, icon: 'sparkle', iconColor: app.brand.plum, fill: '#E9D5F2', stroke: 1.8, weight: 'medium' },
} as const;

type Props = { message: string; tone?: Tone; icon?: IconName; className?: string; style?: CSSProperties };

/** Rounded tinted information card with a leading icon (pink "free booking" / lavender tip). */
export function InfoBanner({ message, tone = 'promo', icon, className, style }: Props) {
  const t = TONES[tone];
  return (
    <div className={className} style={{ background: t.bg, border: `1px solid ${t.border}`, borderRadius: 14, padding: '11px 14px', ...style }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Icon name={icon ?? t.icon} size={18} color={t.iconColor} fill={t.fill} strokeWidth={t.stroke} />
        <AppText size={13} weight={t.weight} color={t.fg} style={{ flex: 1 }}>
          {message}
        </AppText>
      </div>
    </div>
  );
}
