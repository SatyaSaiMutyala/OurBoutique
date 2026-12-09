import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing } from 'react-native';

/** Bell-style wiggle (design class "shake": ±12° in the first half of a 2.2s loop). */
export function Shake({ children }: { children: ReactNode }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const step = (to: number) => Animated.timing(v, { toValue: to, duration: 220, easing: Easing.inOut(Easing.ease), useNativeDriver: true });
    const anim = Animated.loop(Animated.sequence([step(-1), step(1), step(-1), step(1), step(0), Animated.delay(1100)]));
    anim.start();
    return () => anim.stop();
  }, [v]);
  const rotate = v.interpolate({ inputRange: [-1, 1], outputRange: ['-12deg', '12deg'] });
  return <Animated.View style={{ transform: [{ rotate }] }}>{children}</Animated.View>;
}
