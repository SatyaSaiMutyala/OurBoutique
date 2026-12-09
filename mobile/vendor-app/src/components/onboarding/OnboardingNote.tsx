import { View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText, Icon, type IconName } from '../common';
import { ResponsiveContainer } from '../layout';

export type OnboardingNoteTone = 'tip' | 'gold';

const TONES: Record<OnboardingNoteTone, { bg: string; fg: string; icon: string }> = {
  /** Lavender privacy note (#F1E4F7 / #4B1D5E / #66288C). */
  tip: { bg: colors.tipTint, fg: colors.tipText, icon: colors.purple },
  /** Amber promo strip (#FFF6DA / #6A4A06 / #B07C00). */
  gold: { bg: colors.onbGoldTint, fg: colors.onbGoldText, icon: colors.onbGoldIcon },
};

export type OnboardingNoteProps = {
  message: string;
  icon: IconName;
  tone?: OnboardingNoteTone;
  style?: StyleProp<ViewStyle>;
};

/** Full-bleed tinted strip: 22px icon + 13px text, 14×16 padding (design <section> notes). */
export function OnboardingNote({ message, icon, tone = 'tip', style }: OnboardingNoteProps) {
  const styles = useStyles();
  const t = TONES[tone];
  return (
    <View style={[styles.root, { backgroundColor: t.bg }, style]}>
      <ResponsiveContainer style={styles.row}>
        <Icon name={icon} size={22} color={t.icon} strokeWidth={1.8} />
        <AppText size={13} color={t.fg} style={styles.text}>
          {message}
        </AppText>
      </ResponsiveContainer>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { paddingVertical: s(14), paddingHorizontal: s(16) },
  row: { flexDirection: 'row', alignItems: 'center', gap: s(12) },
  text: { flex: 1 },
}));
