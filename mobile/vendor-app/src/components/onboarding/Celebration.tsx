import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, createStyles } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';
import { iconPaths } from '../common/iconPaths';
import { PingRing, PopIn } from '../animations';

const CONFETTI_COLORS = [
  colors.accent,
  colors.primary,
  colors.star,
  colors.violetBright,
  colors.successBright,
  colors.confetti,
  colors.info,
];

/** [left, top, width, height, delay s] — positions from the 390px design frame (07-approved). */
const CONFETTI: [number, number, number, number, number][] = [
  [122, 87, 8, 5, 0.15], [312, 77, 6, 6, 1.19], [144, 51, 8, 5, 2.59], [250, 97, 6, 6, 2.4],
  [130, 56, 5, 9, 0.53], [212, 55, 6, 6, 2.17], [153, 54, 5, 9, 1.42], [303, 53, 6, 11, 2.56],
  [249, 89, 6, 11, 1.51], [102, 55, 8, 5, 1.22], [149, 96, 6, 6, 0.64], [244, 66, 6, 11, 0.08],
  [58, 45, 5, 9, 1.82], [266, 49, 8, 5, 1.36], [158, 57, 6, 6, 1.94], [42, 67, 6, 11, 0.45],
  [177, 62, 5, 9, 0.25], [177, 81, 6, 6, 1.63], [133, 56, 8, 5, 0.38], [64, 60, 6, 6, 0.49],
  [286, 51, 5, 9, 0.68], [336, 66, 6, 6, 1.23], [87, 53, 6, 11, 0.49], [299, 59, 8, 5, 0.16],
];
const DESIGN_FRAME = 390;

const AnimatedPath = Animated.createAnimatedComponent(Path);

type PieceProps = { left: number; top: number; w: number; h: number; delay: number; color: string };

function ConfettiPiece({ left, top, w, h, delay, color }: PieceProps) {
  const { s } = useResponsive();
  const styles = useStyles();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const anim = Animated.loop(Animated.timing(v, { toValue: 1, duration: 2800, easing: Easing.linear, useNativeDriver: true }));
    const t = setTimeout(() => anim.start(), delay * 1000);
    return () => {
      clearTimeout(t);
      anim.stop();
    };
  }, [v, delay]);
  return (
    <Animated.View
      style={[
        styles.piece,
        {
          left: `${(left / DESIGN_FRAME) * 100}%`,
          top: s(top),
          width: s(w),
          height: s(h),
          backgroundColor: color,
          opacity: v.interpolate({ inputRange: [0, 0.12, 1], outputRange: [0, 1, 0] }),
          transform: [
            { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [-s(40), s(170)] }) },
            { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '320deg'] }) },
          ],
        },
      ]}
    />
  );
}

/** Falling confetti layer (design class "conf"); fills its parent. */
export function Confetti({ topOffset = 0 }: { topOffset?: number }) {
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { top: topOffset }]}>
      {CONFETTI.map(([left, top, w, h, delay], i) => (
        <ConfettiPiece key={i} left={left} top={top} w={w} h={h} delay={delay} color={CONFETTI_COLORS[i % CONFETTI_COLORS.length]} />
      ))}
    </View>
  );
}

/** White disc with a drawn checkmark, popping in with two expanding rings (design "pop" + "ring" + "draw"). */
export function SuccessCheck({ size = 82 }: { size?: number }) {
  const { s } = useResponsive();
  const styles = useStyles();
  const draw = useRef(new Animated.Value(30)).current;
  useEffect(() => {
    const anim = Animated.timing(draw, { toValue: 0, duration: 550, delay: 450, easing: Easing.out(Easing.ease), useNativeDriver: false });
    anim.start();
    return () => anim.stop();
  }, [draw]);
  const px = s(size);
  const box = { width: px, height: px, borderRadius: px / 2 };
  return (
    <View style={box}>
      <PingRing color={colors.white} radius={px / 2} />
      <PingRing color={colors.white} radius={px / 2} delay={1000} />
      <PopIn style={[styles.disc, box]}>
        <Svg width={px / 2} height={px / 2} viewBox="0 0 24 24">
          <AnimatedPath
            d={iconPaths.check}
            stroke={colors.primary}
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            strokeDasharray={30}
            strokeDashoffset={draw}
          />
        </Svg>
      </PopIn>
    </View>
  );
}

const useStyles = createStyles(({ s, shadows: sh }) => ({
  piece: { position: 'absolute', borderRadius: s(2) },
  disc: { backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', ...sh.accent },
}));
