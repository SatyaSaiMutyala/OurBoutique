import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, type StyleProp, type ViewStyle } from 'react-native';

type LoopProps = { children?: ReactNode; style?: StyleProp<ViewStyle> };

function useLoop(duration: number, easing = Easing.inOut(Easing.ease)) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: duration / 2, easing, useNativeDriver: true }),
        Animated.timing(v, { toValue: 0, duration: duration / 2, easing, useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [v, duration, easing]);
  return v;
}

/** Breathing scale (design class "pulse") — notification dots. */
export function Pulse({ children, style }: LoopProps) {
  const v = useLoop(1400);
  const scale = v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.35] });
  return <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>;
}

/** Gentle vertical float (design class "float"). */
export function Float({ children, style, distance = 9 }: LoopProps & { distance?: number }) {
  const v = useLoop(4200);
  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [0, -distance] });
  return <Animated.View style={[style, { transform: [{ translateY }] }]}>{children}</Animated.View>;
}

/** Side-to-side drive (design class "drive") — delivery truck. */
export function Drive({ children, style }: LoopProps) {
  const v = useLoop(1100);
  const translateX = v.interpolate({ inputRange: [0, 1], outputRange: [-3, 5] });
  return <Animated.View style={[style, { transform: [{ translateX }] }]}>{children}</Animated.View>;
}

/** Continuous rotation (design class "spin"). */
export function Spin({ children, style, duration = 1300 }: LoopProps & { duration?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const anim = Animated.loop(
      Animated.timing(v, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: true }),
    );
    anim.start();
    return () => anim.stop();
  }, [v, duration]);
  const rotate = v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  return <Animated.View style={[style, { transform: [{ rotate }] }]}>{children}</Animated.View>;
}
