import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, createStyles, type GradientDef, type GradientName } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';
import { AppText, GradientView } from '../common';
import { iconPaths } from '../common/iconPaths';
import { FadeInUp, PingRing, PopIn } from '../animations';
import { ResponsiveContainer } from '../layout';

const CONFETTI_COLORS = [
  colors.accent,
  colors.primary,
  colors.star,
  colors.violetBright,
  colors.successBright,
  colors.confetti,
  colors.info,
];

/** [left, top, width, height, delay s] — positions from the 390px design frame. */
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

/** Falling confetti layer (design class "conf"). */
export function Confetti() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {CONFETTI.map(([left, top, w, h, delay], i) => (
        <ConfettiPiece key={i} left={left} top={top} w={w} h={h} delay={delay} color={CONFETTI_COLORS[i % CONFETTI_COLORS.length]} />
      ))}
    </View>
  );
}

/** White disc with a drawn checkmark, popping in with two expanding rings (classes pop, ring, ring2, draw). */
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

export type SuccessHeroProps = {
  title: string;
  /** Big amount line, e.g. "+₹1,275". */
  amount: string;
  caption?: string;
  /** Background gradient (default: brand header). */
  gradient?: GradientName | GradientDef;
  /** Design height below the status bar (design frame height − 48px status bar). */
  height?: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * Full-bleed gradient success hero: popping check + rings, falling confetti,
 * staggered title / amount / caption. Extends under the status bar.
 */
export function SuccessHero({ title, amount, caption, gradient = 'header', height = 272, style }: SuccessHeroProps) {
  const styles = useStyles();
  const { s } = useResponsive();
  const insets = useSafeAreaInsets();
  return (
    <GradientView gradient={gradient} style={[styles.root, { paddingTop: insets.top, minHeight: insets.top + s(height) }, style]}>
      <Confetti />
      <ResponsiveContainer style={styles.content}>
        <SuccessCheck />
        <FadeInUp index={2}>
          <AppText size={22} weight="bold" color="white" align="center" style={styles.title}>
            {title}
          </AppText>
        </FadeInUp>
        <FadeInUp index={3}>
          <AppText size={40} weight="bold" color="white" align="center" style={styles.amount}>
            {amount}
          </AppText>
        </FadeInUp>
        {caption ? (
          <FadeInUp index={4}>
            <AppText size={14} color="white" align="center" style={styles.caption}>
              {caption}
            </AppText>
          </FadeInUp>
        ) : null}
      </ResponsiveContainer>
    </GradientView>
  );
}

const useStyles = createStyles(({ s, shadows: sh }) => ({
  root: { overflow: 'hidden', justifyContent: 'center' },
  piece: { position: 'absolute', borderRadius: s(2) },
  content: { alignItems: 'center', paddingHorizontal: s(24), paddingBottom: s(26) },
  disc: { backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', ...sh.accent },
  title: { marginTop: s(16) },
  amount: { marginTop: s(6) },
  caption: { marginTop: s(4), opacity: 0.88 },
}));
