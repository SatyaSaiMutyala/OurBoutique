import { useEffect, useRef } from 'react';
import { Animated, Easing, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, createStyles, type GradientDef } from '../../theme';
import { GradientView } from '../common';

/** linear-gradient(90deg,#E45A84,#8E1655) */
const FILL: GradientDef = { colors: [colors.accent, colors.primary], angle: 90 };

export type GradientProgressProps = {
  /** 0–100 */
  percent: number;
  style?: StyleProp<ViewStyle>;
};

/** 5px work-progress bar whose gradient fill grows in from the left (design class "hfill"). */
export function GradientProgress({ percent, style }: GradientProgressProps) {
  const styles = useStyles();
  const grow = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.timing(grow, {
      toValue: 1,
      duration: 1300,
      delay: 300,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    });
    anim.start();
    return () => anim.stop();
  }, [grow]);

  const pct = Math.max(0, Math.min(100, percent));
  return (
    <View
      style={[styles.track, style]}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: pct }}
    >
      <Animated.View style={[styles.fill, { width: `${pct}%`, transform: [{ scaleX: grow }] }]}>
        <GradientView gradient={FILL} style={styles.gradient} />
      </Animated.View>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  track: { flex: 1, height: s(5), borderRadius: s(3), backgroundColor: colors.progressTrack, overflow: 'hidden' },
  fill: { height: '100%', transformOrigin: 'left' },
  gradient: { flex: 1 },
}));
