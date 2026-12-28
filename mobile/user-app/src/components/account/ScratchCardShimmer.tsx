import { useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import { colors, createStyles } from '../../theme';

/** A grey scratch-card outline that softly fades in and out while her cards load. */
export function ScratchCardShimmer() {
  const styles = useStyles();
  const v = useRef(new Animated.Value(0.45)).current;
  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 650, useNativeDriver: true }),
        Animated.timing(v, { toValue: 0.45, duration: 650, useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [v]);
  return <Animated.View accessibilityLabel="Loading your scratch cards" accessibilityRole="progressbar" style={[styles.card, { opacity: v }]} />;
}

const useStyles = createStyles(({ s }) => ({
  card: { height: s(150), borderRadius: s(16), backgroundColor: colors.surfaceDisabled },
}));
