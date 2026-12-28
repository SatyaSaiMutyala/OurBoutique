import { useCallback, useState, type ReactNode } from 'react';
import { Platform, RefreshControl, StatusBar, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import { KeyboardAvoidingView, KeyboardAwareScrollView, KeyboardStickyView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { brand, colors, createStyles } from '../../theme';
import type { TabName } from '../../navigation/goToTab';
import { useAppRefresh } from '../../services/config/ConfigSync';
import { AppTabBar } from './AppTabBar';
import { ResponsiveContainer } from './ResponsiveContainer';

export type ScreenProps = {
  children?: ReactNode;
  /** Header (usually <AppHeader/>) — fixed above the scroll area. */
  header?: ReactNode;
  /** Let the header scroll away with the page (Home, Shop: the hero photo rises into the logo bar). */
  scrollHeader?: boolean;
  /** Bottom tab bar on pushed screens, with this tab highlighted (same screens as the website). */
  tabBar?: TabName;
  /** Fixed footer (usually <StickyFooter/>). Rides on top of the keyboard while it is open. */
  footer?: ReactNode;
  /** Scrollable body (default true). */
  scroll?: boolean;
  /** Centre body content in a readable column on tablets (default true). */
  constrain?: boolean;
  backgroundColor?: string;
  statusBar?: 'light-content' | 'dark-content';
  /** Side gutter of the redesign (14px) + a small top gap — pages made of cards. */
  gutter?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  /** Pull-to-refresh (scrolling screens): this screen's own data, loaded again along with the admin's settings. */
  onRefresh?: () => Promise<unknown> | void;
};

/** Drag-to-dismiss: iOS follows the finger, Android dismisses on drag. */
const KEYBOARD_DISMISS_MODE = Platform.OS === 'ios' ? 'interactive' : 'on-drag';

/**
 * Page scaffold: status bar + header + (scrolling) body + footer.
 *
 * Keyboard handling (identical on iOS & Android, incl. Android edge-to-edge) is built in,
 * so screens never add their own KeyboardAvoidingView:
 * - the body is a KeyboardAwareScrollView — the focused input is scrolled above the
 *   keyboard *and* the footer, and the whole form stays reachable while the keyboard is up;
 * - the footer (primary CTA) sticks to the top of the keyboard;
 * - tapping outside an input or dragging the content dismisses the keyboard.
 *
 * Pull-to-refresh is built in too: pulling a scrolling screen down loads the admin's latest
 * settings and services (and the screen's own data, via `onRefresh`). The spinner shows only for a pull.
 */
export function Screen({
  children,
  header,
  scrollHeader,
  tabBar,
  footer,
  scroll = true,
  constrain = true,
  backgroundColor = colors.background,
  statusBar = 'dark-content',
  gutter,
  contentStyle,
  onRefresh,
}: ScreenProps) {
  const styles = useStyles();
  const { refresh } = useAppRefresh();
  const [pulling, setPulling] = useState(false);
  const pull = useCallback(async () => {
    setPulling(true);
    try {
      await Promise.all([refresh(), onRefresh?.()]);
    } finally {
      setPulling(false);
    }
  }, [refresh, onRefresh]);
  const insets = useSafeAreaInsets();
  const [footerHeight, setFooterHeight] = useState(0);
  const body = constrain ? <ResponsiveContainer style={styles.grow}>{children}</ResponsiveContainer> : children;

  // With the keyboard open, the footer's home-indicator padding is hidden behind the keyboard.
  const footerSlack = Math.max(0, insets.bottom - styles.footerGap.height);
  const onFooterLayout = (e: LayoutChangeEvent) => setFooterHeight(e.nativeEvent.layout.height);

  if (!scroll) {
    // Fixed layouts: shrink the body and lift the footer with the keyboard.
    return (
      <View style={[styles.root, { backgroundColor }]}>
        <StatusBar barStyle={statusBar} />
        {header}
        <KeyboardAvoidingView behavior="padding" style={styles.grow}>
          <View style={[styles.grow, contentStyle]}>{body}</View>
          {footer}
        </KeyboardAvoidingView>
        {tabBar ? <AppTabBar active={tabBar} /> : null}
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor }]}>
      <StatusBar barStyle={statusBar} />
      {scrollHeader ? null : header}
      <KeyboardAwareScrollView
        style={styles.grow}
        contentContainerStyle={[styles.scrollContent, gutter && styles.gutter, contentStyle]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={KEYBOARD_DISMISS_MODE}
        // Keep the caret clear of the sticky footer that sits on the keyboard.
        bottomOffset={(footer ? footerHeight - footerSlack : 0) + styles.footerGap.height}
        refreshControl={<RefreshControl refreshing={pulling} onRefresh={pull} tintColor={colors.primary} colors={[colors.primary]} />}
      >
        {scrollHeader ? <View style={styles.scrollHeader}>{header}</View> : null}
        {body}
      </KeyboardAwareScrollView>
      {footer ? (
        <KeyboardStickyView offset={{ opened: footerSlack }} onLayout={onFooterLayout}>
          {footer}
        </KeyboardStickyView>
      ) : null}
      {tabBar ? <AppTabBar active={tabBar} /> : null}
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { flex: 1 },
  grow: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingBottom: s(16) },
  gutter: { paddingTop: s(4), paddingHorizontal: s(brand.gutter), paddingBottom: s(24) },
  /** Above the body, so the search / bag icons stay on top of the hero photo. */
  scrollHeader: { zIndex: 1 },
  /** Breathing room between the focused input / footer and the keyboard. */
  footerGap: { height: s(12) },
}));
