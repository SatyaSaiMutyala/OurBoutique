import { View } from 'react-native';
import { colors, createStyles, type ColorToken } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';
import { Icon, type IconName } from './Icon';
import { PressableScale } from './PressableScale';
import { Pulse } from '../animations/Pulse';

export type IconButtonVariant = 'glass' | 'plain' | 'tint' | 'white' | 'outline';

export type IconButtonProps = {
  icon: IconName;
  onPress?: () => void;
  accessibilityLabel: string;
  variant?: IconButtonVariant;
  /** Design size of the round button in px. */
  size?: number;
  iconSize?: number;
  color?: ColorToken | (string & {});
  strokeWidth?: number;
  /** Fill colour (e.g. a filled heart when saved). */
  fill?: ColorToken | (string & {});
  /** Shows the yellow pulsing notification dot. */
  dot?: boolean;
};

const BG: Record<IconButtonVariant, string> = {
  glass: colors.overlayLight,
  plain: colors.transparent,
  tint: colors.tintPink,
  white: colors.white,
  outline: colors.white,
};

/** Round icon-only button (header actions, back button, call / chat buttons). */
export function IconButton({
  icon,
  onPress,
  accessibilityLabel,
  variant = 'glass',
  size = 38,
  iconSize = 20,
  color,
  strokeWidth = 2,
  fill,
  dot,
}: IconButtonProps) {
  const styles = useStyles();
  const { s } = useResponsive();
  const fg = color ?? (variant === 'glass' || variant === 'plain' ? 'white' : 'primary');
  return (
    <PressableScale onPress={onPress} accessibilityLabel={accessibilityLabel} hitSlop={6}>
      <View
        style={[
          styles.base,
          { width: s(size), height: s(size), backgroundColor: BG[variant] },
          variant === 'outline' && styles.outline,
        ]}
      >
        <Icon name={icon} size={iconSize} color={fg} strokeWidth={strokeWidth} fill={fill} />
        {dot && (
          <Pulse style={styles.dot}>
            <View style={styles.dotInner} />
          </Pulse>
        )}
      </View>
    </PressableScale>
  );
}

const useStyles = createStyles(({ s }) => ({
  base: { borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  outline: { borderWidth: 1, borderColor: colors.border },
  dot: { position: 'absolute', top: s(4), right: s(5) },
  dotInner: {
    width: s(8),
    height: s(8),
    borderRadius: s(4),
    backgroundColor: colors.highlight,
    borderWidth: 1.5,
    borderColor: colors.primaryDark,
  },
}));
