import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText } from './AppText';
import { PressableScale } from './PressableScale';
import { FadeInUp } from '../animations/FadeInUp';

export type SectionProps = {
  title?: string;
  /** Right-aligned link, e.g. "See all". */
  actionLabel?: string;
  onActionPress?: () => void;
  /** Custom node instead of the action link. */
  right?: ReactNode;
  children?: ReactNode;
  /** No top gap (first section under a header). */
  first?: boolean;
  /** Inner padding; set false for full-bleed list sections. */
  padded?: boolean;
  /** Entrance stagger index; pass null to disable the animation. */
  animateIndex?: number | null;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
};

/** White card band separated by 8px of page background — the core layout block of the design. */
export function Section({
  title,
  actionLabel,
  onActionPress,
  right,
  children,
  first,
  padded = true,
  animateIndex = 0,
  style,
  contentStyle,
}: SectionProps) {
  const styles = useStyles();
  const header = title ? (
    <View style={[styles.header, !padded && styles.headerPadded]}>
      <AppText size={16} weight="bold" style={styles.title}>
        {title}
      </AppText>
      {right ??
        (actionLabel ? (
          <PressableScale onPress={onActionPress} accessibilityLabel={actionLabel} hitSlop={8}>
            <AppText size={13} weight="bold" color="primary">
              {actionLabel}
            </AppText>
          </PressableScale>
        ) : null)}
    </View>
  ) : null;

  const body = (
    <View style={[styles.base, !first && styles.gap, padded && styles.padded, style]}>
      {header}
      <View style={contentStyle}>{children}</View>
    </View>
  );

  return animateIndex === null ? body : <FadeInUp index={animateIndex}>{body}</FadeInUp>;
}

const useStyles = createStyles(({ s }) => ({
  base: { backgroundColor: colors.surface },
  gap: { marginTop: s(8) },
  padded: { padding: s(16) },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: s(12) },
  headerPadded: { paddingHorizontal: s(16), paddingTop: s(14), marginBottom: s(4) },
  title: { flexShrink: 1 },
}));
