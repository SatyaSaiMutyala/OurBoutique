import { useEffect, useRef } from 'react';
import { Animated, type StyleProp, type ViewStyle } from 'react-native';
import { colors, createStyles } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';

export type BlinkingCaretProps = {
  /** Design height in px. */
  height?: number;
  style?: StyleProp<ViewStyle>;
};

/** Text caret with the design's 1s step-end blink (class "caret"). */
export function BlinkingCaret({ height = 22, style }: BlinkingCaretProps) {
  const styles = useStyles();
  const { s } = useResponsive();
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.delay(500),
        Animated.timing(opacity, { toValue: 0, duration: 0, useNativeDriver: true }),
        Animated.delay(500),
        Animated.timing(opacity, { toValue: 1, duration: 0, useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [opacity]);

  return <Animated.View style={[styles.caret, { height: s(height), opacity }, style]} />;
}

const useStyles = createStyles(() => ({
  caret: { width: 2, backgroundColor: colors.accent },
}));
