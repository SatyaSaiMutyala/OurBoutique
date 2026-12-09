import type { ReactNode } from 'react';
import { ActivityIndicator, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText } from './AppText';
import { GradientView } from './GradientView';
import { Icon, type IconName } from './Icon';
import { PressableScale } from './PressableScale';
import { Shine } from '../animations/Shine';

export type ButtonVariant = 'primary' | 'outline' | 'soft' | 'ghost' | 'white';
export type ButtonSize = 'lg' | 'md' | 'sm';

export type ButtonProps = {
  title: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  iconLeft?: IconName;
  iconRight?: IconName;
  /** Custom leading node (e.g. emoji) */
  leading?: ReactNode;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  /** Animated light sweep on primary buttons (design "shine"). */
  shine?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
};

const HEIGHT: Record<ButtonSize, number> = { lg: 52, md: 44, sm: 34 };
const FONT: Record<ButtonSize, number> = { lg: 17, md: 15, sm: 13 };
const RADIUS: Record<ButtonSize, number> = { lg: 12, md: 10, sm: 8 };

const FG: Record<ButtonVariant, string> = {
  primary: colors.white,
  outline: colors.primary,
  soft: colors.primary,
  ghost: colors.primary,
  white: colors.primary,
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'lg',
  iconLeft,
  iconRight,
  leading,
  disabled,
  loading,
  fullWidth = true,
  shine = true,
  style,
  accessibilityLabel,
}: ButtonProps) {
  const styles = useStyles();
  const fg = FG[variant];
  const sizeStyle = { height: styles[size].height, borderRadius: styles[size].borderRadius };

  const content = (
    <View style={styles.content}>
      {leading}
      {iconLeft && <Icon name={iconLeft} size={FONT[size] + 3} color={fg} strokeWidth={2.2} />}
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <AppText size={FONT[size]} weight="bold" color={fg} letterSpacing={0.1} numberOfLines={1}>
          {title}
        </AppText>
      )}
      {iconRight && <Icon name={iconRight} size={FONT[size] + 3} color={fg} strokeWidth={2.2} />}
    </View>
  );

  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: !!disabled }}
      style={[
        fullWidth && styles.fullWidth,
        variant === 'primary' && styles.primaryShadow,
        disabled && styles.disabled,
        style,
      ]}
    >
      {variant === 'primary' ? (
        <GradientView gradient="button" style={[styles.base, sizeStyle]}>
          {content}
          {shine && !disabled && <Shine />}
        </GradientView>
      ) : (
        <View style={[styles.base, sizeStyle, styles[variant]]}>{content}</View>
      )}
    </PressableScale>
  );
}

const useStyles = createStyles(({ s, shadows: sh }) => ({
  fullWidth: { alignSelf: 'stretch' },
  base: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden', paddingHorizontal: s(16) },
  content: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: s(10) },
  primaryShadow: { ...sh.button, borderRadius: s(12) },
  disabled: { opacity: 0.5 },
  lg: { height: s(HEIGHT.lg), borderRadius: s(RADIUS.lg) },
  md: { height: s(HEIGHT.md), borderRadius: s(RADIUS.md) },
  sm: { height: s(HEIGHT.sm), borderRadius: s(RADIUS.sm), paddingHorizontal: s(12) },
  primary: {},
  outline: { borderWidth: 1.5, borderColor: colors.primary, backgroundColor: colors.surface },
  soft: { backgroundColor: colors.tintPink },
  ghost: { backgroundColor: colors.transparent },
  white: { backgroundColor: colors.white },
}));

