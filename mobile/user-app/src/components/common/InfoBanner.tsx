import { View, type StyleProp, type ViewStyle } from 'react-native';
import { brand, brandGradients, colors, createStyles, type GradientDef } from '../../theme';
import { AppText } from './AppText';
import { GradientView } from './GradientView';
import { Icon, type IconName } from './Icon';

/** promo / tip = booking notes (small icon) · the rest = order notes with a white icon tile. */
export type InfoBannerTone = 'promo' | 'tip' | 'peach' | 'lavender' | 'success';

const flat = (color: string): GradientDef => ({ colors: [color, color], angle: 100 });

type ToneStyle = { bg: GradientDef; border: string; fg: string; icon: IconName; iconColor: string; iconFill?: string; tile: boolean; weight: 'regular' | 'medium' | 'semibold' };

const TONES: Record<InfoBannerTone, ToneStyle> = {
  /** Pink card — "Booking is free…". */
  promo: { bg: flat(brand.pinkCard), border: '#F6CDE2', fg: brand.plum, icon: 'tag', iconColor: brand.magenta, tile: false, weight: 'semibold' },
  /** Lavender hint — "Your tailor measures you at the home visit…". */
  tip: { bg: flat('#F5ECFB'), border: '#EADCF4', fg: brand.heading, icon: 'sparkle', iconColor: brand.plum, iconFill: '#E9D5F2', tile: false, weight: 'medium' },
  /** Peach note — "Issue with fit? Free alteration within 7 days." */
  peach: { bg: brandGradients.heroPeach, border: brand.cardBorder, fg: brand.textMuted, icon: 'info', iconColor: colors.warning, tile: true, weight: 'regular' },
  lavender: { bg: brandGradients.promoLavender, border: brand.cardBorder, fg: brand.textMuted, icon: 'info', iconColor: brand.plum, tile: true, weight: 'regular' },
  /** Green note — "Paid … · nothing more to pay". */
  success: { bg: flat(colors.successTint), border: brand.cardBorder, fg: brand.textMuted, icon: 'check', iconColor: colors.success, tile: true, weight: 'regular' },
};

export type InfoBannerProps = {
  message: string;
  /** Bold lead-in before the message. */
  lead?: string;
  tone?: InfoBannerTone;
  /** Overrides the tone's default icon. */
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
};

/** Rounded tinted information card with a leading icon. */
export function InfoBanner({ message, lead, tone = 'promo', icon, style }: InfoBannerProps) {
  const styles = useStyles();
  const t = TONES[tone];
  const glyph = <Icon name={icon ?? t.icon} size={18} color={t.iconColor} fill={t.iconFill} strokeWidth={2} />;
  return (
    <GradientView gradient={t.bg} style={[styles.root, { borderColor: t.border }, t.tile && styles.roomy, style]}>
      {t.tile ? <View style={styles.tile}>{glyph}</View> : glyph}
      <AppText size={13} lineHeight={18.5} weight={t.weight} color={t.fg} style={styles.text}>
        {lead ? (
          <AppText size={13} lineHeight={18.5} weight="bold" color={brand.text}>
            {lead}
          </AppText>
        ) : null}
        {message}
      </AppText>
    </GradientView>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { flexDirection: 'row', alignItems: 'center', gap: s(10), paddingVertical: s(11), paddingHorizontal: s(14), borderRadius: s(14), borderWidth: 1 },
  roomy: { gap: s(12), paddingVertical: s(12) },
  tile: { width: s(36), height: s(36), borderRadius: s(11), backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1 },
}));
