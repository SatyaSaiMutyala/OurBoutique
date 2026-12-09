import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, type StyleProp, type ViewStyle } from 'react-native';
import { useResponsive } from '../../hooks/useResponsive';

/** Gentle float with a tilt (design class "bob": translateY 0 → -6px, rotate 0 → -2deg, 3s ease-in-out). */
export function Bob({ children, style }: { children?: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { s } = useResponsive();
  const v = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const ease = Easing.inOut(Easing.ease);
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 1500, easing: ease, useNativeDriver: true }),
        Animated.timing(v, { toValue: 0, duration: 1500, easing: ease, useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [v]);

  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [0, -s(6)] });
  const rotate = v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-2deg'] });
  return <Animated.View style={[style, { transform: [{ translateY }, { rotate }] }]}>{children}</Animated.View>;
}
