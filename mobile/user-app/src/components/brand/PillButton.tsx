import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useResponsive } from '../../hooks/useResponsive';
import { brand, colors, createStyles } from '../../theme';
import { Shine } from '../animations/Shine';
import { AppText } from '../common/AppText';
import { GradientView } from '../common/GradientView';
import { Icon, type IconName } from '../common/Icon';
import { PressableScale } from '../common/PressableScale';

export type PillButtonProps = {
  title: string;
  onPress?: () => void;
  /** solid = plum pill (Book Tailor, Book Now) · outline = magenta outline (Explore Store). */
  variant?: 'solid' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  /** Trailing icon (default arrow →). Pass null for none. */
  icon?: IconName | null;
  /** Icon before the label (payment lock). */
  leadingIcon?: IconName;
  /** Arrow inside a ring (hero "Book Tailor ⊙→"). */
  ringIcon?: boolean;
  fullWidth?: boolean;
  disabled?: boolean;
  shine?: boolean;
  /** Design-px overrides for the compact pills of the cards. */
  height?: number;
  fontSize?: number;
  paddingHorizontal?: number;
  gap?: number;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

const H = { sm: 34, md: 42, lg: 50 } as const;
const F = { sm: 13.5, md: 15.5, lg: 17 } as const;

/** Rounded pill CTA of the redesign. */
export function PillButton({
  title,
  onPress,
  variant = 'solid',
  size = 'md',
  icon = 'arrowRight',
  leadingIcon,
  ringIcon,
  fullWidth,
  disabled,
  shine,
  height = H[size],
  fontSize = F[size],
  paddingHorizontal = size === 'sm' ? 14 : 20,
  gap = 8,
  accessibilityLabel,
  style,
}: PillButtonProps) {
  const styles = useStyles();
  const { s } = useResponsive();
  const solid = variant === 'solid';
  const fg = solid ? colors.white : brand.plum;
  const box = { height: s(height), paddingHorizontal: s(paddingHorizontal), gap: s(gap) };
  const content = (
    <>
      {leadingIcon ? <Icon name={leadingIcon} size={fontSize} color={fg} strokeWidth={2.2} /> : null}
      <AppText size={fontSize} weight="semibold" color={fg} numberOfLines={1} style={styles.title}>
        {title}
      </AppText>
      {icon ? (
        ringIcon ? (
          <View style={[styles.ring, { borderColor: fg }]}>
            <Icon name={icon} size={fontSize} color={fg} strokeWidth={2.2} />
          </View>
        ) : (
          <Icon name={icon} size={fontSize + 3} color={fg} strokeWidth={2.2} />
        )
      ) : null}
    </>
  );
  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: !!disabled }}
      style={[styles.root, fullWidth ? styles.full : styles.hug, solid && styles.shadow, disabled && styles.disabled, style]}
    >
      {solid ? (
        <GradientView gradient="button" style={[styles.base, box]}>
          {content}
          {shine && !disabled ? <Shine /> : null}
        </GradientView>
      ) : (
        <View style={[styles.base, styles.outline, box]}>{content}</View>
      )}
    </PressableScale>
  );
}

const useStyles = createStyles(({ s, shadows }) => ({
  root: { borderRadius: 999 },
  full: { alignSelf: 'stretch' },
  hug: { alignSelf: 'flex-start' },
  shadow: { ...shadows.button },
  disabled: { opacity: 0.5 },
  base: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: 999, overflow: 'hidden' },
  outline: { borderWidth: 1.5, borderColor: brand.magenta, backgroundColor: colors.surface },
  title: { flexShrink: 1 },
  ring: { borderRadius: 999, borderWidth: 1.5, padding: s(2) },
}));
