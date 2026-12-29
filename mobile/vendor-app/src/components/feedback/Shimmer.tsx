import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Easing, View, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';
import { useResponsive } from '../../hooks/useResponsive';
import { colors } from '../../theme';

/**
 * One soft pulse shared by every shimmer block on screen, so they all breathe together and only one
 * animation runs (on the native thread) however many blocks there are. It stops when the last block goes.
 */
let pulse: Animated.Value | null = null;
let loop: Animated.CompositeAnimation | null = null;
let users = 0;

function useSharedPulse() {
  const [value] = useState(() => (pulse ??= new Animated.Value(0.45)));
  useEffect(() => {
    users += 1;
    if (users === 1) {
      loop = Animated.loop(
        Animated.sequence([
          Animated.timing(value, { toValue: 1, duration: 650, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(value, { toValue: 0.45, duration: 650, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ]),
      );
      loop.start();
    }
    return () => {
      users -= 1;
      if (users === 0) {
        loop?.stop();
        loop = null;
      }
    };
  }, [value]);
  return value;
}

export type ShimmerProps = {
  /** Width in design px (scaled like the rest of the app), or a percentage. Default: full width. */
  w?: number | `${number}%`;
  /** Height in design px. */
  h?: number;
  /** Corner radius in design px. Default 8. */
  r?: number;
  /** Round (avatar, icon): `h` for both sides. */
  circle?: boolean;
  /** On a dark or coloured card (the pink gradient headers): a see-through white block. */
  onDark?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** A placeholder block in the shape of what is loading (photo, line of text, button). */
export function Shimmer({ w = '100%', h = 12, r = 8, circle, onDark, style }: ShimmerProps) {
  const { s } = useResponsive();
  const opacity = useSharedPulse();
  const width: DimensionValue = circle ? s(h) : typeof w === 'number' ? s(w) : w;
  return (
    <Animated.View
      style={[
        { width, height: s(h), borderRadius: circle ? s(h) / 2 : s(r), backgroundColor: onDark ? 'rgba(255,255,255,0.22)' : colors.surfaceDisabled, opacity },
        style,
      ]}
    />
  );
}

/** Lines of text: the last one shorter, like a paragraph. */
export function ShimmerLines({ lines = 2, h = 11, gap = 8, widths, style }: { lines?: number; h?: number; gap?: number; widths?: (number | `${number}%`)[]; style?: StyleProp<ViewStyle> }) {
  const { s } = useResponsive();
  return (
    <View style={[{ gap: s(gap) }, style]}>
      {Array.from({ length: lines }, (_, i) => (
        <Shimmer key={i} h={h} w={widths?.[i] ?? (i === lines - 1 && lines > 1 ? '60%' : '100%')} />
      ))}
    </View>
  );
}

/** Wraps placeholders: screen readers hear "Loading …" once instead of every block. */
export function ShimmerGroup({ label, children, style }: { label: string; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={label} style={style}>
      {children}
    </View>
  );
}
