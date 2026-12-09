import { View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText, Icon, type IconName } from '../common';

export type PillTone = 'accent' | 'violet' | 'success' | 'successSolid' | 'warning' | 'brand' | 'info' | 'neutral';

const TONES: Record<PillTone, { bg: string; fg: string }> = {
  accent: { bg: colors.accent, fg: colors.white },
  violet: { bg: colors.tintLavender, fg: colors.violet },
  success: { bg: colors.successTint, fg: colors.success },
  successSolid: { bg: colors.success, fg: colors.white },
  warning: { bg: colors.warningTintStrong, fg: colors.warning },
  brand: { bg: colors.tintPink, fg: colors.primary },
  info: { bg: colors.infoTint, fg: colors.infoText },
  neutral: { bg: colors.surfaceMuted, fg: colors.textMuted },
};

export type PillProps = {
  label: string;
  tone?: PillTone;
  icon?: IconName;
  /** Design font size (10.5 on the work board, 11 elsewhere). */
  size?: number;
  style?: StyleProp<ViewStyle>;
};

/** Fully rounded status pill (design: padding 4px 9px, radius 20, bold 10.5–11px). */
export function Pill({ label, tone = 'brand', icon, size = 11, style }: PillProps) {
  const styles = useStyles();
  const t = TONES[tone];
  return (
    <View style={[styles.pill, { backgroundColor: t.bg }, style]}>
      {icon && <Icon name={icon} size={14} color={t.fg} strokeWidth={2.2} />}
      <AppText size={size} weight="bold" color={t.fg} numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  pill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(4),
    paddingHorizontal: s(9),
    paddingVertical: s(4),
    borderRadius: s(20),
  },
}));
