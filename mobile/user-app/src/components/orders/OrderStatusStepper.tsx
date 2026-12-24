import { useEffect, useRef } from 'react';
import { Animated, Easing, View, type StyleProp, type ViewStyle } from 'react-native';
import { brand, colors, createStyles } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';
import { AppText, Icon } from '../common';
import { PingRing, PopIn } from '../animations';

export type OrderStatusStepperProps = {
  steps: string[];
  /** Index of the step in progress; earlier steps are done. */
  currentIndex: number;
  style?: StyleProp<ViewStyle>;
};

/** Horizontal order progress inside the status card (Booked → Delivered): plum done, magenta current, grey next. */
export function OrderStatusStepper({ steps, currentIndex, style }: OrderStatusStepperProps) {
  const styles = useStyles();
  const { s } = useResponsive();
  const fill = useRef(new Animated.Value(0)).current;
  const fraction = steps.length > 1 ? Math.min(currentIndex, steps.length - 1) / (steps.length - 1) : 0;
  const inset = 50 / steps.length; // centre of the first column, in %

  useEffect(() => {
    const anim = Animated.timing(fill, { toValue: 1, duration: 1300, delay: 300, easing: Easing.out(Easing.ease), useNativeDriver: true });
    anim.start();
    return () => anim.stop();
  }, [fill]);

  return (
    <View style={style}>
      <View style={styles.row}>
        <View style={[styles.track, { left: `${inset}%`, right: `${inset}%` }]}>
          <Animated.View
            style={[styles.trackFill, { width: `${fraction * 100}%`, transform: [{ scaleX: fill }] }]}
          />
        </View>
        {steps.map((label, i) => {
          const done = i < currentIndex;
          const current = i === currentIndex;
          return (
            <View key={label} style={styles.step} accessible accessibilityLabel={`${label}${done ? ', done' : current ? ', in progress' : ''}`}>
              {done ? (
                <PopIn delay={i * 120} style={styles.doneDot}>
                  <Icon name="check" size={13} color="white" strokeWidth={3} />
                </PopIn>
              ) : current ? (
                <View style={styles.dotBox}>
                  <PingRing color={colors.accentRing} radius={s(12)} />
                  <View style={styles.currentDot} />
                </View>
              ) : (
                <View style={styles.pendingDot} />
              )}
              <AppText
                size={11.5}
                weight={current ? 'bold' : done ? 'semibold' : 'regular'}
                color={current ? brand.magenta : done ? brand.plum : brand.textMuted}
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
    row: { flexDirection: 'row' },
    track: { position: 'absolute', top: s(11), height: 2, backgroundColor: brand.stepLine },
    trackFill: { height: '100%', backgroundColor: brand.plum, transformOrigin: 'left' },
    step: { flex: 1, alignItems: 'center', gap: s(6) },
    dotBox: dot,
    doneDot: { ...dot, backgroundColor: brand.plum, alignItems: 'center', justifyContent: 'center' },
    currentDot: { ...dot, backgroundColor: brand.magenta, borderWidth: 4, borderColor: colors.white, outlineWidth: 1.5, outlineColor: brand.magenta, outlineStyle: 'solid' },
    pendingDot: { ...dot, borderWidth: 2, borderColor: brand.stepIdle, backgroundColor: colors.white },
  };
});
