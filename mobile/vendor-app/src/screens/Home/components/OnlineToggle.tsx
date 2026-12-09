import { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import { colors, createStyles } from '../../../theme';
import { useResponsive } from '../../../hooks/useResponsive';
import { AppText, PressableScale } from '../../../components/common';
import { Pulse } from '../../../components/animations';

type Props = { online: boolean; onToggle: () => void };

/** "Online · accepting orders" switch row on the hero header (design {{label}} / {{track}} / {{knob}}). */
export function OnlineToggle({ online, onToggle }: Props) {
  const styles = useStyles();
  const { s } = useResponsive();
  const knob = useRef(new Animated.Value(online ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(knob, { toValue: online ? 1 : 0, duration: 250, easing: Easing.out(Easing.ease), useNativeDriver: true }).start();
  }, [knob, online]);

  const label = online ? 'Online · accepting orders' : 'Offline · paused';
  return (
    <PressableScale
      onPress={onToggle}
      activeScale={0.98}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: online }}
      style={styles.root}
    >
      <Pulse>
        <View style={[styles.dot, { backgroundColor: online ? colors.online : colors.textPlaceholder }]} />
      </Pulse>
      <AppText size={14} weight="semibold" color="white" style={styles.label}>
        {label}
      </AppText>
      <View style={[styles.track, { backgroundColor: online ? colors.successBrightAlt : colors.white30 }]}>
        <Animated.View
          style={[styles.knob, { transform: [{ translateX: knob.interpolate({ inputRange: [0, 1], outputRange: [0, s(20)] }) }] }]}
        />
      </View>
    </PressableScale>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: {
    marginTop: s(12),
    marginHorizontal: s(16),
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(10),
    paddingVertical: s(10),
    paddingHorizontal: s(12),
    borderRadius: s(12),
    backgroundColor: colors.ordGlass,
  },
  dot: { width: s(9), height: s(9), borderRadius: s(4.5) },
  label: { flex: 1 },
  track: { width: s(44), height: s(24), borderRadius: s(12) },
  knob: { position: 'absolute', top: s(3), left: s(3), width: s(18), height: s(18), borderRadius: s(9), backgroundColor: colors.white },
}));
