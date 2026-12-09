import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, type StyleProp, type ViewStyle } from 'react-native';

export type FadeInProps = {
  children?: ReactNode;
  delay?: number;
  /** Render without animating (opacity 1). */
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Opacity fade on mount (design class "fade": fadein .5s ease) — header rows, sticky bars. */
export function FadeIn({ children, delay = 0, disabled, style }: FadeInProps) {
  const opacity = useRef(new Animated.Value(disabled ? 1 : 0)).current;

  useEffect(() => {
    if (disabled) return;
    Animated.timing(opacity, { toValue: 1, duration: 500, delay, easing: Easing.ease, useNativeDriver: true }).start();
  }, [opacity, delay, disabled]);

  return <Animated.View style={[style, { opacity }]}>{children}</Animated.View>;
}
