import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import { colors, createStyles } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';
import { PressableScale } from '../common';

export type ToggleSwitchProps = {
  value: boolean;
  onValueChange: (next: boolean) => void;
  accessibilityLabel: string;
};

/** 40×24 pill switch with an 18px knob (design: green #22B35E on, #D9C6DE off, .2s transition). */
export function ToggleSwitch({ value, onValueChange, accessibilityLabel }: ToggleSwitchProps) {
  const styles = useStyles();
  const { s } = useResponsive();
  const v = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(v, { toValue: value ? 1 : 0, duration: 200, easing: Easing.out(Easing.ease), useNativeDriver: false }).start();
  }, [v, value]);

  return (
    <PressableScale
      onPress={() => onValueChange(!value)}
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value }}
      hitSlop={8}
    >
      <Animated.View
        style={[
          styles.track,
          { backgroundColor: v.interpolate({ inputRange: [0, 1], outputRange: [colors.toggleOff, colors.successBrightAlt] }) },
        ]}
      >
        <Animated.View style={[styles.knob, { left: v.interpolate({ inputRange: [0, 1], outputRange: [s(3), s(19)] }) }]} />
      </Animated.View>
    </PressableScale>
  );
}

const useStyles = createStyles(({ s }) => ({
  track: { width: s(40), height: s(24), borderRadius: s(12) },
  knob: { position: 'absolute', top: s(3), width: s(18), height: s(18), borderRadius: s(9), backgroundColor: colors.white },
}));
