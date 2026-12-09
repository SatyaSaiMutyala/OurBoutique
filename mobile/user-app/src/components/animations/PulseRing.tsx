import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

/** Shared driver for the design's "ring"/"ring2" classes: scale .85 → 1.9, opacity .6 → 0, every 2s. */
function useRing(duration: number, delay: number) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const anim = Animated.loop(
      Animated.timing(v, { toValue: 1, duration, easing: Easing.out(Easing.ease), useNativeDriver: true }),
    );
    // CSS animation-delay applies to the first cycle only.
    const t = setTimeout(() => anim.start(), delay);
    return () => {
      clearTimeout(t);
      anim.stop();
    };
  }, [v, duration, delay]);
  return {
    opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] }),
    transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1.9] }) }],
  };
}

export type PulseRingProps = {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  duration?: number;
  delay?: number;
};

/** Wraps children in an expanding, fading ring animation. */
export function PulseRing({ children, style, duration = 2000, delay = 0 }: PulseRingProps) {
  const ring = useRing(duration, delay);
  return (
    <Animated.View pointerEvents="none" style={[style, ring]}>
      {children}
    </Animated.View>
  );
}

export type PingRingProps = { color: string; radius: number; delay?: number; duration?: number };

/** Filled disc that pings outward; fills its (relatively positioned) parent. */
export function PingRing({ color, radius, delay = 0, duration = 2000 }: PingRingProps) {
  const ring = useRing(duration, delay);
  return (
    <Animated.View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { borderRadius: radius, backgroundColor: color }, ring]}
    />
  );
}
