import { useRef } from 'react';
import { Animated, Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export type PressableScaleProps = Omit<PressableProps, 'style'> & {
  /** Applied to the pressable itself, so layout styles (flex, width, margins) behave normally. */
  style?: StyleProp<ViewStyle>;
  /** Scale while pressed (design: .press:active → scale(.97)). */
  activeScale?: number;
};

/** Pressable with the design's subtle press-down feedback. */
export function PressableScale({ style, activeScale = 0.97, onPressIn, onPressOut, ...rest }: PressableScaleProps) {
  const scale = useRef(new Animated.Value(1)).current;
  const animate = (to: number) =>
    Animated.spring(scale, { toValue: to, useNativeDriver: true, speed: 40, bounciness: 0 }).start();

  return (
    <AnimatedPressable
      accessibilityRole="button"
      onPressIn={e => {
        animate(activeScale);
        onPressIn?.(e);
      }}
      onPressOut={e => {
        animate(1);
        onPressOut?.(e);
      }}
      style={[style, { transform: [{ scale }] }]}
      {...rest}
    />
  );
}
