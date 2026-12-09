import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, type StyleProp, type ViewStyle } from 'react-native';

export type FadeInUpProps = {
  children: ReactNode;
  /** Stagger index — matches the design's .d1 … .d9 delays (60ms steps). */
  index?: number;
  delay?: number;
  distance?: number;
  style?: StyleProp<ViewStyle>;
};

/** Entrance animation used by sections & tiles (design class "fu"). */
export function FadeInUp({ children, index = 0, delay, distance = 16, style }: FadeInUpProps) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: 650,
      delay: delay ?? index * 60,
      easing: Easing.bezier(0.2, 0.7, 0.2, 1),
      useNativeDriver: true,
    }).start();
  }, [progress, delay, index]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: progress,
          transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [distance, 0] }) }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
