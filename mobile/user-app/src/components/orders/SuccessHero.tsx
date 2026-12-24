import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { brand, brandGradients, colors, createStyles } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';
import { AppText, GradientView, IconButton } from '../common';
import { iconPaths } from '../common/iconPaths';
import { FadeInUp } from '../animations';
import { PingRing, PopIn } from '../animations';

/** Light pink confetti (#F9A1BA) — no matching theme token. */
const CONFETTI_PINK = colors.confetti;
const CONFETTI_COLORS = [
  brand.magenta,
  brand.plum,
  colors.star,
  colors.violetBright,
  colors.successBright,
  CONFETTI_PINK,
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

function ConfettiPiece({ left, top, w, h, delay, color }: { left: number; top: number; w: number; h: number; delay: number; color: string }) {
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
            { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [-s(60), s(170)] }) },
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

/** Plum disc with a drawn checkmark, popping in with two expanding rings. */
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
      <PingRing color="#E9B6D6" radius={px / 2} />
      <PingRing color="#E9B6D6" radius={px / 2} delay={1000} />
      <PopIn style={[styles.disc, box]}>
        <Svg width={px / 2} height={px / 2} viewBox="0 0 24 24">
          <AnimatedPath
            d={iconPaths.check}
            stroke={colors.white}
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
  /** Big amount line, e.g. "Free" / "₹1,500". */
  amount: string;
  caption?: string;
  /** Round ✕ at the top right (leave the flow). */
  onClose?: () => void;
};

/** Pink hero card: popping check + rings, falling confetti, serif title, big amount and caption. */
export function SuccessHero({ title, amount, caption, onClose }: SuccessHeroProps) {
  const styles = useStyles();
  return (
    <View style={styles.shadow}>
      <GradientView gradient={brandGradients.heroPink} style={styles.root}>
        <Confetti />
        {onClose ? (
          <View style={styles.close}>
            <IconButton icon="close" accessibilityLabel="Go to home" variant="plain" color={brand.plum} size={36} iconSize={22} strokeWidth={2.4} onPress={onClose} />
          </View>
        ) : null}
        <SuccessCheck size={72} />
        <FadeInUp index={2}>
          <AppText family="serif" size={23} weight="bold" color={brand.heading} align="center" style={styles.title}>
            {title}
          </AppText>
        </FadeInUp>
        <FadeInUp index={3}>
          <AppText size={36} weight="bold" color={brand.plum} align="center" style={styles.amount}>
            {amount}
          </AppText>
        </FadeInUp>
        {caption ? (
          <FadeInUp index={4}>
            <AppText size={14} color={brand.textMuted} align="center" style={styles.amount}>
              {caption}
            </AppText>
          </FadeInUp>
        ) : null}
      </GradientView>
    </View>
  );
}

const useStyles = createStyles(({ s, shadows }) => ({
  shadow: { borderRadius: s(18), ...shadows.brandCard },
  root: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: s(250),
    borderRadius: s(18),
    borderWidth: 1,
    borderColor: brand.cardBorder,
    paddingTop: s(26),
    paddingHorizontal: s(24),
    paddingBottom: s(22),
  },
  close: { position: 'absolute', top: s(8), right: s(8), zIndex: 1 },
  piece: { position: 'absolute', borderRadius: s(2) },
  disc: { backgroundColor: brand.plum, alignItems: 'center', justifyContent: 'center', ...shadows.button },
  title: { marginTop: s(14) },
  amount: { marginTop: s(4) },
}));
