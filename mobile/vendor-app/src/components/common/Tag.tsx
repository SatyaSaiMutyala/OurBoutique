import { View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export type TagTone = 'success' | 'info' | 'warning' | 'violet' | 'brand' | 'neutral' | 'accent';

const TONES: Record<TagTone, { bg: string; fg: string }> = {
  success: { bg: colors.successTint, fg: colors.success },
  info: { bg: colors.infoTint, fg: colors.infoText },
  warning: { bg: colors.warningTintStrong, fg: colors.warning },
  violet: { bg: colors.tintLavender, fg: colors.violet },
  brand: { bg: colors.tintPink, fg: colors.primary },
  neutral: { bg: colors.surfaceMuted, fg: colors.textMuted },
  accent: { bg: colors.accent, fg: colors.white },
};

export type TagProps = {
  label: string;
  tone?: TagTone;
  icon?: IconName;
  size?: 'sm' | 'md';
  style?: StyleProp<ViewStyle>;
};

/** Small status pill: "Delivered · 6 Dec", "Fastrack", "Delivered by Ramesh". */
export function Tag({ label, tone = 'brand', icon, size = 'sm', style }: TagProps) {
  const styles = useStyles();
  const t = TONES[tone];
  return (
    <View style={[styles.base, size === 'md' && styles.md, { backgroundColor: t.bg }, style]}>
      {icon && <Icon name={icon} size={12} color={t.fg} strokeWidth={2.2} />}
      <AppText size={size === 'md' ? 12.5 : 11.5} weight="bold" color={t.fg}>
        {label}
      </AppText>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  base: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(4),
    paddingHorizontal: s(8),
    paddingVertical: s(3),
    borderRadius: s(8),
  },
  md: { paddingHorizontal: s(10), paddingVertical: s(4) },
}));
