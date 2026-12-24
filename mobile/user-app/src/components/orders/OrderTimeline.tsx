import { useEffect, useRef } from 'react';
import { Animated, Easing, View, type StyleProp, type ViewStyle } from 'react-native';
import { brand, colors, createStyles } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';
import { AppText, Icon } from '../common';
import { FadeInUp } from '../animations';
import { PingRing, PopIn } from '../animations';

/** Grey connector below the in-progress step. */
const TRACK_GREY = brand.stepLine;
/** Accent ring pulse (rgba(228,90,132,0.45)). */
const ACCENT_RING = colors.accentRing;

export type TimelineState = 'done' | 'current' | 'pending';

export type TimelineEvent = {
  title: string;
  subtitle: string;
  state: TimelineState;
};

export type OrderTimelineProps = {
  events: TimelineEvent[];
  style?: StyleProp<ViewStyle>;
};

/** Vertical order journey: plum done dots, pulsing current dot, hollow pending dot; the line fills top → bottom. */
export function OrderTimeline({ events, style }: OrderTimelineProps) {
  const styles = useStyles();
  const { s } = useResponsive();
  const progress = useRef(new Animated.Value(0)).current;
  const segments = Math.max(events.length - 1, 1);

  useEffect(() => {
    const anim = Animated.timing(progress, { toValue: 1, duration: 1600, delay: 300, easing: Easing.out(Easing.ease), useNativeDriver: true });
    anim.start();
    return () => anim.stop();
  }, [progress]);

  return (
    <View style={style}>
      {events.map((event, i) => {
        const last = i === events.length - 1;
        const scaleY = progress.interpolate({
          inputRange: [i / segments, (i + 1) / segments],
          outputRange: [0, 1],
          extrapolate: 'clamp',
        });
        return (
          <FadeInUp key={event.title} index={i + 1} style={[styles.row, last && styles.last]}>
            {!last ? (
              <Animated.View
                style={[
                  styles.line,
                  { backgroundColor: event.state === 'done' ? brand.plum : TRACK_GREY, transform: [{ scaleY }] },
                ]}
              />
            ) : null}
            {event.state === 'done' ? (
              <PopIn delay={i * 120} style={styles.doneDot}>
                <Icon name="check" size={12} color="white" strokeWidth={3} />
              </PopIn>
            ) : event.state === 'current' ? (
              <View style={styles.dotBox}>
                <PingRing color={ACCENT_RING} radius={s(11)} />
                <View style={styles.currentDot} />
              </View>
            ) : (
              <View style={styles.pendingDot} />
            )}
            <View style={styles.text}>
              <AppText
                size={14.5}
                weight={event.state === 'pending' ? 'medium' : 'bold'}
                color={event.state === 'pending' ? brand.textMuted : event.state === 'current' ? brand.magenta : brand.text}
              >
                {event.title}
              </AppText>
              <AppText size={12.5} color={brand.textMuted}>
                {event.subtitle}
              </AppText>
            </View>
          </FadeInUp>
        );
      })}
    </View>
  );
}

const useStyles = createStyles(({ s }) => {
  const dot = { width: s(22), height: s(22), borderRadius: s(11) };
  return {
    row: { flexDirection: 'row', gap: s(14), paddingBottom: s(16) },
    last: { paddingBottom: 0 },
    line: { position: 'absolute', left: s(10), top: s(24), bottom: -2, width: 2, transformOrigin: 'top' },
    dotBox: dot,
    doneDot: { ...dot, backgroundColor: brand.plum, alignItems: 'center', justifyContent: 'center' },
    currentDot: { ...dot, backgroundColor: colors.white, borderWidth: s(6), borderColor: brand.magenta },
    pendingDot: { ...dot, borderWidth: 2, borderColor: brand.stepIdle, backgroundColor: colors.white },
    text: { flex: 1 },
  };
});
