import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';

export type ProgressBarProps = {
  /** 0 – 1 */
  progress: number;
  color?: string;
  trackColor?: string;
  /** Design height in px. */
  height?: number;
  rounded?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Horizontal progress bar that grows in on mount (design class "hfill"). */
export function ProgressBar({
  progress,
  color = colors.accent,
  trackColor = colors.progressTrack,
  height = 4,
  rounded = true,
  style,
}: ProgressBarProps) {
  const { s } = useResponsive();
  const [width, setWidth] = useState(0);
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: progress,
      duration: 1300,
      delay: 300,
      easing: Easing.out(Easing.ease),
      useNativeDriver: false,
    }).start();
  }, [anim, progress]);

  const h = s(height);
  return (
    <View
      onLayout={e => setWidth(e.nativeEvent.layout.width)}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}
      style={[styles.track, { height: h, backgroundColor: trackColor, borderRadius: rounded ? h / 2 : 0 }, style]}
    >
      <Animated.View
        style={[styles.fill, { backgroundColor: color, width: anim.interpolate({ inputRange: [0, 1], outputRange: [0, width] }) }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { overflow: 'hidden' },
  fill: { height: '100%' },
});
