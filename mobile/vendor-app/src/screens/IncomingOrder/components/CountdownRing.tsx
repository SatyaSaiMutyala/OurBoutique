import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors, createStyles } from '../../../theme';
import { useResponsive } from '../../../hooks/useResponsive';
import { AppText } from '../../../components/common';
import { PingRing } from '../../../components/animations';

/** Response window used for the ring's full sweep (requests expire after 30 min). */
const WINDOW_SECONDS = 30 * 60;
const R = 18;
const CIRCUMFERENCE = 2 * Math.PI * R;

const mmss = (sec: number) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

/** "29:12 to respond" — ticks every second from the order's respondMins (design 09 countdown ring). */
export function CountdownRing({ minutes }: { minutes: number }) {
  const styles = useStyles();
  const { s } = useResponsive();
  const [left, setLeft] = useState(Math.max(0, Math.round(minutes * 60)));

  useEffect(() => {
    const id = setInterval(() => setLeft(v => Math.max(0, v - 1)), 1000);
    return () => clearInterval(id);
  }, []);

  const size = s(132);
  const offset = CIRCUMFERENCE * (1 - Math.min(1, left / WINDOW_SECONDS));
  return (
    <View style={[styles.root, { width: size, height: size }]} accessible accessibilityLabel={`${mmss(left)} to respond`}>
      <View style={styles.ringBox}>
        <PingRing color={colors.ordAlertRing} radius={s(56)} />
      </View>
      <Svg width={size} height={size} viewBox="0 0 44 44" style={styles.svg}>
        <Circle cx={22} cy={22} r={R} fill="none" stroke={colors.ordRingTrack} strokeWidth={3} />
        <Circle
          cx={22}
          cy={22}
          r={R}
          fill="none"
          stroke={colors.ordAlert}
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray={`${CIRCUMFERENCE}`}
          strokeDashoffset={offset}
          transform="rotate(-90 22 22)"
        />
      </Svg>
      <View style={styles.center}>
        <AppText size={32} weight="bold" color="white">
          {mmss(left)}
        </AppText>
        <AppText size={11} color={colors.white80}>
          to respond
        </AppText>
      </View>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { position: 'relative' },
  ringBox: { position: 'absolute', top: s(10), left: s(10), right: s(10), bottom: s(10) },
  svg: { position: 'absolute', top: 0, left: 0 },
  center: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
}));
