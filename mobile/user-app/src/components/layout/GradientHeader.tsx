import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, createStyles } from '../../theme';
import { AppText, GradientView, IconButton } from '../common';
import { FadeIn } from '../animations/FadeIn';
import { ResponsiveContainer } from './ResponsiveContainer';

export type GradientHeaderProps = {
  title?: string;
  subtitle?: string;
  /** Shows the back chevron. Defaults to navigation.goBack(). */
  showBack?: boolean;
  onBack?: () => void;
  /** Right-aligned actions (IconButtons). */
  right?: ReactNode;
  /** Replaces the default title row entirely (e.g. Home's location row). */
  titleRow?: ReactNode;
  /** Extra content under the title row (search bar, stepper, stats…). */
  children?: ReactNode;
  /** Larger title used on tab roots ("My orders", "Rewards"). */
  large?: boolean;
  /** Faint decorative circle at the top-right (default true). */
  decoration?: boolean;
  /** Fade the title row in on mount, like the design's "fade" class (default true). */
  fadeTitle?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * Brand gradient header that extends under the status bar.
 * Matches the design: 160° gradient, decorative translucent circle top-right.
 */
export function GradientHeader({
  title,
  subtitle,
  showBack = true,
  onBack,
  right,
  titleRow,
  children,
  large,
  decoration = true,
  fadeTitle = true,
  style,
}: GradientHeaderProps) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const handleBack = onBack ?? (() => navigation.canGoBack() && navigation.goBack());

  return (
    <GradientView gradient="header" style={[styles.root, { paddingTop: insets.top + styles.topGap.height }, style]}>
      {decoration && <View pointerEvents="none" style={styles.circle} />}
      <ResponsiveContainer>
        {/* Design: the title row fades in when the screen opens (class "fade"). */}
        <FadeIn disabled={!fadeTitle}>
        {titleRow ?? (
          <View style={[styles.row, large && styles.rowLarge]}>
            {showBack && (
              <View style={styles.back}>
                <IconButton icon="chevronLeft" variant="plain" size={36} iconSize={24} strokeWidth={2.4} onPress={handleBack} accessibilityLabel="Back" />
              </View>
            )}
            <View style={styles.titles}>
              {title ? (
                <AppText size={large ? 22 : 19} weight="bold" color="white" letterSpacing={-0.2} numberOfLines={1}>
                  {title}
                </AppText>
              ) : null}
              {subtitle ? (
                <AppText size={13} color={colors.whiteMuted} numberOfLines={1} style={styles.subtitle}>
                  {subtitle}
                </AppText>
              ) : null}
            </View>
            {right ? <View style={styles.right}>{right}</View> : null}
          </View>
        )}
        </FadeIn>
        {children}
      </ResponsiveContainer>
    </GradientView>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { overflow: 'hidden' },
  topGap: { height: s(6) },
  circle: {
    position: 'absolute',
    right: -s(60),
    top: -s(50),
    width: s(200),
    height: s(200),
    borderRadius: s(100),
    backgroundColor: colors.overlayFaint,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: s(10), paddingHorizontal: s(16), paddingTop: s(2), paddingBottom: s(14) },
  rowLarge: { paddingTop: s(6) },
  back: { marginLeft: -s(6) },
  titles: { flex: 1 },
  subtitle: { marginTop: 1 },
  right: { flexDirection: 'row', alignItems: 'center', gap: s(8) },
}));
