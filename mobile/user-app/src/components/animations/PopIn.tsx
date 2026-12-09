import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, type StyleProp, type ViewStyle } from 'react-native';

export type PopInProps = { children?: ReactNode; delay?: number; style?: StyleProp<ViewStyle> };

/** Scale-in with a slight overshoot on mount (design class "pop": 0 → 1.14 → 1). */
export function PopIn({ children, delay = 0, style }: PopInProps) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const anim = Animated.timing(v, {
      toValue: 1,
      duration: 750,
      delay,
      easing: Easing.bezier(0.2, 0.9, 0.3, 1.3),
      useNativeDriver: true,
    });
    anim.start();
    return () => anim.stop();
  }, [v, delay]);
  return <Animated.View style={[style, { transform: [{ scale: v }] }]}>{children}</Animated.View>;
}
