import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, type StyleProp, type ViewStyle } from 'react-native';
import { useResponsive } from '../../hooks/useResponsive';

/** Vertical hop (design class "bounce": translateY 0 → -7px, 1.6s ease-in-out). */
export function Bounce({ children, style }: { children?: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { s } = useResponsive();
  const v = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const ease = Easing.inOut(Easing.ease);
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 800, easing: ease, useNativeDriver: true }),
        Animated.timing(v, { toValue: 0, duration: 800, easing: ease, useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [v]);

  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [0, -s(7)] });
  return <Animated.View style={[style, { transform: [{ translateY }] }]}>{children}</Animated.View>;
}
