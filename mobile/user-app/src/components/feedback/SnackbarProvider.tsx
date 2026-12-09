import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing } from 'react-native';
import { KeyboardStickyView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, createStyles } from '../../theme';
import { AppText, Icon, PressableScale, type IconName } from '../common';

export type SnackbarType = 'error' | 'success' | 'info';

export type SnackbarOptions = {
  /** Text to show — for API errors pass the backend's `message`. */
  message: string;
  type?: SnackbarType;
  /** ms before auto-hide (default 3500). */
  duration?: number;
  actionLabel?: string;
  onAction?: () => void;
};

type SnackbarContextValue = {
  showSnackbar: (options: SnackbarOptions | string) => void;
  hideSnackbar: () => void;
};

const SnackbarContext = createContext<SnackbarContextValue | null>(null);

const TYPE_META: Record<SnackbarType, { icon: IconName; accent: string }> = {
  error: { icon: 'info', accent: colors.snackbarError },
  success: { icon: 'check', accent: colors.successBright },
  info: { icon: 'info', accent: colors.highlight },
};

/**
 * App-wide snackbar shown at the bottom-centre of the screen.
 * Error messages from the backend are displayed through this — never Alert.alert.
 *
 *   const { showSnackbar } = useSnackbar();
 *   showSnackbar({ message: error.message, type: 'error' });
 */
export function SnackbarProvider({ children }: { children: ReactNode }) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const [current, setCurrent] = useState<SnackbarOptions | null>(null);
  const anim = useRef(new Animated.Value(0)).current;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hideSnackbar = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    Animated.timing(anim, { toValue: 0, duration: 200, easing: Easing.in(Easing.ease), useNativeDriver: true }).start(
      ({ finished }) => finished && setCurrent(null),
    );
  }, [anim]);

  const showSnackbar = useCallback((options: SnackbarOptions | string) => {
    const next = typeof options === 'string' ? { message: options } : options;
    if (timer.current) clearTimeout(timer.current);
    setCurrent({ type: 'error', duration: 3500, ...next });
  }, []);

  useEffect(() => {
    if (!current) return;
    anim.setValue(0);
    Animated.spring(anim, { toValue: 1, useNativeDriver: true, speed: 16, bounciness: 6 }).start();
    timer.current = setTimeout(hideSnackbar, current.duration);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [current, anim, hideSnackbar]);

  const value = useMemo(() => ({ showSnackbar, hideSnackbar }), [showSnackbar, hideSnackbar]);
  const meta = TYPE_META[current?.type ?? 'error'];

  return (
    <SnackbarContext.Provider value={value}>
      {children}
      {current && (
        // Rides above the keyboard so form errors stay visible while typing
        // (the home-indicator inset is hidden behind the keyboard, hence `opened`).
        <KeyboardStickyView
          pointerEvents="box-none"
          offset={{ opened: insets.bottom }}
          style={[styles.host, { bottom: insets.bottom + styles.offset.height }]}
        >
          <Animated.View
            accessibilityLiveRegion="polite"
            accessibilityRole="alert"
            style={[
              styles.snackbar,
              {
                opacity: anim,
                transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }],
              },
            ]}
          >
            <Icon name={meta.icon} size={18} color={meta.accent} strokeWidth={2.2} />
            <AppText size={13.5} weight="medium" color="white" style={styles.message}>
              {current.message}
            </AppText>
            {current.actionLabel ? (
              <PressableScale
                hitSlop={8}
                accessibilityLabel={current.actionLabel}
                onPress={() => {
                  current.onAction?.();
                  hideSnackbar();
                }}
              >
                <AppText size={13.5} weight="bold" color={meta.accent}>
                  {current.actionLabel}
                </AppText>
              </PressableScale>
            ) : null}
          </Animated.View>
        </KeyboardStickyView>
      )}
    </SnackbarContext.Provider>
  );
}

export function useSnackbar(): SnackbarContextValue {
  const ctx = useContext(SnackbarContext);
  if (!ctx) throw new Error('useSnackbar must be used inside <SnackbarProvider>');
  return ctx;
}

const useStyles = createStyles(({ s, isTablet, shadows: sh }) => ({
  host: { position: 'absolute', left: 0, right: 0, alignItems: 'center', paddingHorizontal: s(16) },
  offset: { height: s(84) },
  snackbar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(10),
    maxWidth: isTablet ? s(520) : '100%',
    minHeight: s(48),
    paddingHorizontal: s(16),
    paddingVertical: s(12),
    borderRadius: s(12),
    backgroundColor: colors.textStrong,
    ...sh.card,
  },
  message: { flexShrink: 1 },
}));
