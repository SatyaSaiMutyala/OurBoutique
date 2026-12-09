import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';
import { Drive } from '../animations/Pulse';
import { ResponsiveContainer } from '../layout/ResponsiveContainer';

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
  /** Green coupon strip — "FIRST100: ₹100 off on your first order". */
  promo: { bg: colors.promoTint, fg: colors.promoText, icon: 'tag', iconColor: colors.success, strokeWidth: 2, weight: 'semibold' },
  /** Lavender hint — "Not sure? Tailor will re-measure…". */
  tip: { bg: colors.tipTint, fg: colors.tipText, icon: 'sparkle', iconColor: colors.purple, iconFill: colors.tintPurple, strokeWidth: 1.8, weight: 'regular' },
  /** Amber status strip — delivery ETA. */
  amber: { bg: colors.warningTint, fg: colors.textBody, icon: 'truck', iconColor: colors.warning, strokeWidth: 2, weight: 'regular' },
  /** Peach note — "Issue with fit? Free alteration within 7 days." */
  peach: { bg: colors.peachTint, fg: colors.peachText, icon: 'info', iconColor: colors.warning, strokeWidth: 2, weight: 'regular' },
};

export type InfoBannerProps = {
  message: string;
  /** Bold first line; puts the icon in a 44px white tile (ETA banner). */
  title?: string;
  tone?: InfoBannerTone;
  /** Overrides the tone's default icon. */
  icon?: IconName;
  /** Animate the icon tile side to side (delivery truck). */
  driving?: boolean;
  /** Trailing node (e.g. call button). */
  right?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/** Full-bleed tinted information strip with a leading icon; content is centred on tablets. */
export function InfoBanner({ message, title, tone = 'promo', icon, driving, right, style }: InfoBannerProps) {
  const styles = useStyles();
  const t = TONES[tone];
  const glyph = (
    <Icon name={icon ?? t.icon} size={title ? 24 : 18} color={t.iconColor} fill={t.iconFill} strokeWidth={t.strokeWidth} />
  );
  const leading = title ? <View style={styles.tile}>{glyph}</View> : glyph;

  return (
    <View style={[styles.root, title ? styles.rich : styles.compact, { backgroundColor: t.bg }, tone === 'amber' && styles.amberBorder, style]}>
      <ResponsiveContainer style={[styles.row, title ? styles.richGap : styles.compactGap]}>
        {driving ? <Drive>{leading}</Drive> : leading}
        <View style={styles.text}>
          {title ? (
            <AppText size={16} weight="bold">
              {title}
            </AppText>
          ) : null}
          <AppText size={title ? 12.5 : 13} weight={title ? 'regular' : t.weight} color={t.fg}>
            {message}
          </AppText>
        </View>
        {right}
      </ResponsiveContainer>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { paddingHorizontal: s(16) },
  rich: { paddingVertical: s(14) },
  compact: { paddingVertical: s(11) },
  amberBorder: { borderBottomWidth: 1, borderBottomColor: colors.warningBorder },
  row: { flexDirection: 'row', alignItems: 'center' },
  richGap: { gap: s(12) },
  compactGap: { gap: s(10) },
  tile: { width: s(44), height: s(44), borderRadius: s(12), backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1 },
}));
