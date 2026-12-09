import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

/**
 * Diagonal light sweep across a surface (design class "shine").
 * Render as the last child of a container with overflow: 'hidden'.
 */
export function Shine({ duration = 3400 }: { duration?: number }) {
  const [width, setWidth] = useState(0);
  const v = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!width) return;
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: duration * 0.55, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.delay(duration * 0.45),
        Animated.timing(v, { toValue: 0, duration: 0, useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [v, width, duration]);

  const band = width * 0.36;
  const translateX = v.interpolate({ inputRange: [0, 1], outputRange: [-band * 1.4, width + band] });

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} onLayout={e => setWidth(e.nativeEvent.layout.width)}>
      {width > 0 && (
        <Animated.View style={[styles.band, { width: band, transform: [{ translateX }, { skewX: '-20deg' }] }]}>
          <LinearGradient
            colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.38)', 'rgba(255,255,255,0)']}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  band: { position: 'absolute', top: 0, bottom: 0, left: 0 },
});
