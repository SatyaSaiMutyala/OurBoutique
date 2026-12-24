import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { brand, colors, createStyles } from '../../theme';
import { AppText } from './AppText';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';
import { FadeInUp } from '../animations/FadeInUp';

export type SectionProps = {
  title?: string;
  /** Right-aligned link, e.g. "Edit". */
  actionLabel?: string;
  actionAccessibilityLabel?: string;
  onActionPress?: () => void;
  children?: ReactNode;
  /**
   * booking = soft lavender card with the title inside (booking steps) · order = white card with the
   * title inside (order pages) · page = title above a white card (account pages) · plain = title, no card.
   */
  variant?: 'booking' | 'order' | 'page' | 'plain';
  /** No top gap (first section under a header). */
  first?: boolean;
  /** Inner padding; set false for edge-to-edge rows inside the card. */
  padded?: boolean;
  /** Entrance stagger index; pass null to disable the animation. */
  animateIndex?: number | null;
  contentStyle?: StyleProp<ViewStyle>;
};

const TITLE_SIZE = { booking: 17.5, order: 19, page: 18.5, plain: 18.5 } as const;

/** Titled block of the redesign — same cards as the website's phone view. */
export function Section({
  title,
  actionLabel,
  actionAccessibilityLabel,
  onActionPress,
  children,
  variant = 'booking',
  first,
  padded = true,
  animateIndex = 0,
  contentStyle,
}: SectionProps) {
  const styles = useStyles();
  const inside = variant === 'booking' || variant === 'order';
  const header = title ? (
    <View style={[styles.header, inside && !padded && styles.headerPadded]}>
      <AppText family="serif" size={TITLE_SIZE[variant]} weight="bold" color={brand.heading} style={styles.title} accessibilityRole="header">
        {title}
      </AppText>
      {actionLabel ? (
        <PressableScale onPress={onActionPress} accessibilityLabel={actionAccessibilityLabel ?? actionLabel} hitSlop={8} style={styles.action}>
          <AppText size={13.5} weight={variant === 'order' ? 'semibold' : 'bold'} color={brand.magenta}>
            {actionLabel}
          </AppText>
          {variant === 'order' ? <Icon name="arrowRight" size={15} color={brand.magenta} strokeWidth={2.2} /> : null}
        </PressableScale>
      ) : null}
    </View>
  ) : null;

  const content = <View style={contentStyle}>{children}</View>;
  // The clip sits inside the shadowed card — iOS drops the shadow of a view that clips.
  const card = (inner: ReactNode) => (
    <View style={[styles.card, variant === 'booking' && styles.lavender]}>
      <View style={[styles.clip, padded && (variant === 'order' ? styles.padded16 : styles.padded14)]}>{inner}</View>
    </View>
  );
  const body = (
    <View style={!first && styles[variant]}>
      {inside ? (
        card(
          <>
            {header}
            {content}
          </>,
        )
      ) : (
        <>
          {header}
          {variant === 'plain' ? content : card(content)}
        </>
      )}
    </View>
  );

  return animateIndex === null ? body : <FadeInUp index={animateIndex}>{body}</FadeInUp>;
}

const useStyles = createStyles(({ s, shadows }) => ({
  booking: { marginTop: s(12) },
  order: { marginTop: s(14) },
  page: { marginTop: s(20) },
  plain: { marginTop: s(20) },
  card: { borderRadius: s(16), borderWidth: 1, borderColor: brand.cardBorder, backgroundColor: colors.surface, ...shadows.brandCard },
  lavender: { backgroundColor: brand.lavenderCard },
  clip: { borderRadius: s(15), overflow: 'hidden' },
  padded14: { padding: s(14) },
  padded16: { padding: s(16) },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: s(12), marginBottom: s(11) },
  headerPadded: { paddingHorizontal: s(14), paddingTop: s(14), marginBottom: s(4) },
  title: { flexShrink: 1 },
  action: { flexDirection: 'row', alignItems: 'center', gap: s(4) },
}));
