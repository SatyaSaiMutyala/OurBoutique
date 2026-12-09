import { useEffect, useRef } from 'react';
import { Animated, Easing, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, createStyles } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';
import { AppText, Icon } from '../common';
import { PingRing, PopIn } from '../animations';

/** Translucent whites used on the gradient header (design rgba values). */
const TRACK_WHITE = colors.white30;
const RING_WHITE = colors.white50;
const PENDING_LABEL = colors.white70;

export type OrderStatusStepperProps = {
  steps: readonly string[];
  /** Index of the step in progress; earlier steps are done. Use steps.length when every step is done, −1 for none. */
  currentIndex: number;
  style?: StyleProp<ViewStyle>;
};

/** Horizontal order-progress stepper rendered inside the gradient header (Accepted → Delivered). */
export function OrderStatusStepper({ steps, currentIndex, style }: OrderStatusStepperProps) {
  const styles = useStyles();
  const { s } = useResponsive();
  const fill = useRef(new Animated.Value(0)).current;
  const reached = Math.max(0, Math.min(currentIndex, steps.length - 1));
  const fraction = steps.length > 1 ? reached / (steps.length - 1) : 0;
  const inset = 50 / steps.length; // centre of the first column, in %

  useEffect(() => {
    // Design class "hfill": scaleX 0 → 1, 1.3s, .3s delay.
    const anim = Animated.timing(fill, { toValue: 1, duration: 1300, delay: 300, easing: Easing.out(Easing.ease), useNativeDriver: true });
    anim.start();
    return () => anim.stop();
  }, [fill]);

  return (
    <View style={[styles.root, style]}>
      <View style={styles.row}>
        <View style={[styles.track, { left: `${inset}%`, right: `${inset}%` }]}>
          <Animated.View style={[styles.trackFill, { width: `${fraction * 100}%`, transform: [{ scaleX: fill }] }]} />
        </View>
        {steps.map((label, i) => {
          const done = i < currentIndex;
          const current = i === currentIndex;
          return (
            <View
              key={label}
              style={styles.step}
              accessible
              accessibilityLabel={`${label}${done ? ', done' : current ? ', in progress' : ''}`}
            >
              {done ? (
                <PopIn delay={i * 120} style={styles.doneDot}>
                  <Icon name="check" size={14} color="primary" strokeWidth={3} />
                </PopIn>
              ) : current ? (
                <View style={styles.dotBox}>
                  <PingRing color={RING_WHITE} radius={s(12)} />
                  <View style={styles.currentDot} />
                </View>
              ) : (
                <View style={styles.pendingDot} />
              )}
              <AppText
                size={11}
                weight={current ? 'bold' : 'medium'}
                color={done || current ? 'white' : PENDING_LABEL}
                align="center"
                numberOfLines={1}
              >
                {label}
              </AppText>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const useStyles = createStyles(({ s }) => {
  const dot = { width: s(24), height: s(24), borderRadius: s(12) };
  return {
    root: { paddingTop: s(4), paddingHorizontal: s(16), paddingBottom: s(18) },
    row: { flexDirection: 'row', paddingHorizontal: s(4) },
    track: { position: 'absolute', top: s(11), height: 2, backgroundColor: TRACK_WHITE },
    trackFill: { height: '100%', backgroundColor: colors.white, transformOrigin: 'left' },
    step: { flex: 1, alignItems: 'center', gap: s(6) },
    dotBox: dot,
    doneDot: { ...dot, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
    currentDot: { ...dot, backgroundColor: colors.highlight, borderWidth: 3, borderColor: colors.white },
    pendingDot: { ...dot, borderWidth: 2, borderColor: RING_WHITE },
  };
});
