import type { IconName } from '../../../../components/common';
import { Icon } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { bookingColors } from './tokens';

type Tone = 'promo' | 'tip';

const TONES = {
  /** Green strip — "Booking is free…". */
  promo: { bg: bookingColors.promoTint, fg: bookingColors.promoText, icon: 'tag', iconColor: app.colors.success, fill: undefined, stroke: 2, weight: 'semibold' },
  /** Lavender hint — "Your tailor measures you at the home visit…". */
  tip: { bg: bookingColors.tipTint, fg: bookingColors.tipText, icon: 'sparkle', iconColor: bookingColors.purple, fill: bookingColors.tintPurple, stroke: 1.8, weight: 'regular' },
} as const;

type Props = { message: string; tone?: Tone; icon?: IconName; className?: string };

/** Full-bleed tinted information strip with a leading icon (the app's InfoBanner, compact). */
export function InfoBanner({ message, tone = 'promo', icon, className }: Props) {
  const t = TONES[tone];
  return (
    <div className={className} style={{ background: t.bg, padding: '11px 16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, maxWidth: app.maxWidth, margin: '0 auto' }}>
        <Icon name={icon ?? t.icon} size={18} color={t.iconColor} fill={t.fill} strokeWidth={t.stroke} />
        <AppText size={13} weight={t.weight} color={t.fg} style={{ flex: 1 }}>
          {message}
        </AppText>
      </div>
    </div>
  );
}
