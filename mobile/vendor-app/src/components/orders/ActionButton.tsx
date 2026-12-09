import { Platform, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, createStyles } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';
import { AppText, GradientView, Icon, PressableScale, type IconName } from '../common';
import { Shine } from '../animations';

export type ActionButtonTone = 'success' | 'purple';

export type ActionButtonProps = {
  title: string;
  onPress?: () => void;
  /** success = green gradient (Accept order), purple = solid purple (Submit measurements). */
  tone: ActionButtonTone;
  icon?: IconName;
  /** Design height in px. */
  height?: number;
  /** Looks disabled but stays pressable (so the screen can explain why). */
  dimmed?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

const SUCCESS_GRADIENT = { colors: [colors.success, colors.successBright], angle: 90 };

/** Coloured CTA with the design's shine sweep — green "Accept order", purple "Submit & Request Payment". */
export function ActionButton({ title, onPress, tone, icon, height = 52, dimmed, accessibilityLabel, style }: ActionButtonProps) {
  const styles = useStyles();
  const { s } = useResponsive();
  const content = (
    <>
      <View style={styles.content}>
        {icon && <Icon name={icon} size={20} color="white" strokeWidth={3} />}
        <AppText size={17} weight="bold" color="white" letterSpacing={0.1} numberOfLines={1}>
          {title}
        </AppText>
      </View>
      {!dimmed && <Shine />}
    </>
  );
  const box = [styles.base, { height: s(height) }];
  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: !!dimmed }}
      style={[tone === 'success' ? styles.successShadow : styles.purpleShadow, dimmed && styles.dimmed, style]}
    >
      {tone === 'success' ? (
        <GradientView gradient={SUCCESS_GRADIENT} style={box}>
          {content}
        </GradientView>
      ) : (
        <View style={[box, styles.purple]}>{content}</View>
      )}
    </PressableScale>
  );
}

function shadow(color: string, opacity: number, y: number, blur: number): ViewStyle {
  return Platform.select<ViewStyle>({
    ios: { shadowColor: color, shadowOpacity: opacity, shadowOffset: { width: 0, height: y }, shadowRadius: blur / 2 },
    default: { elevation: 6, shadowColor: color },
  })!;
}

const useStyles = createStyles(({ s }) => ({
  base: { borderRadius: s(12), overflow: 'hidden', alignItems: 'center', justifyContent: 'center', paddingHorizontal: s(12) },
  content: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: s(8) },
  purple: { backgroundColor: colors.purple },
  // 0 8px 18px rgba(34,137,77,0.3) / 0 8px 16px rgba(102,40,140,0.25)
  successShadow: { ...shadow(colors.success, 0.3, s(8), s(18)), borderRadius: s(12) },
  purpleShadow: { ...shadow(colors.purple, 0.25, s(8), s(16)), borderRadius: s(12) },
  dimmed: { opacity: 0.5 },
}));
