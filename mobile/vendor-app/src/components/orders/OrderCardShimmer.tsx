import { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import { colors, createStyles } from '../../theme';

/** Grey card outlines that softly fade in and out while the boutique's orders load for the first time. */
export function OrderCardShimmer({ count = 3, label = 'Loading orders' }: { count?: number; label?: string }) {
  const styles = useStyles();
  const v = useRef(new Animated.Value(0.45)).current;
  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 650, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(v, { toValue: 0.45, duration: 650, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [v]);

  return (
    <View accessibilityLabel={label} accessibilityRole="progressbar" style={styles.list}>
      {Array.from({ length: count }, (_, i) => (
        <Animated.View key={i} style={[styles.card, { opacity: v }]}>
          <View style={styles.photo} />
          <View style={styles.lines}>
            <View style={[styles.line, styles.wide]} />
            <View style={styles.line} />
            <View style={[styles.line, styles.short]} />
          </View>
        </Animated.View>
      ))}
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  list: { gap: s(12), marginTop: s(14) },
  card: { flexDirection: 'row', gap: s(12), padding: s(14), borderRadius: s(18), borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white },
  photo: { width: s(64), height: s(64), borderRadius: s(14), backgroundColor: colors.surfaceDisabled },
  lines: { flex: 1, gap: s(10), justifyContent: 'center' },
  line: { height: s(10), width: '60%', borderRadius: s(5), backgroundColor: colors.surfaceDisabled },
  wide: { width: '85%' },
  short: { width: '35%' },
}));
