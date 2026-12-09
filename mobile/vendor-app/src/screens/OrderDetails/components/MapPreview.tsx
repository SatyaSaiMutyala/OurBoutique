import { View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { colors, createStyles } from '../../../theme';
import { Icon } from '../../../components/common';
import { Bounce, PingRing } from '../../../components/animations';
import { useResponsive } from '../../../hooks/useResponsive';

/** Static mini-map with a bouncing pin (design 10 address card). */
export function MapPreview() {
  const styles = useStyles();
  const { s } = useResponsive();
  return (
    <View style={styles.root} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width="100%" height="100%" viewBox="0 0 320 100" preserveAspectRatio="xMidYMid slice">
        <Rect width={320} height={100} fill={colors.ordMapBg} />
        <Rect x={20} y={10} width={60} height={30} fill={colors.ordMapPark} />
        <Rect x={210} y={56} width={70} height={34} fill={colors.ordMapPark} />
        <Rect x={120} y={60} width={40} height={30} fill={colors.ordMapWater} />
        <Path d="M0 60 L320 40" stroke={colors.white} strokeWidth={9} />
        <Path d="M0 60 L320 40" stroke={colors.ordMapRoad} strokeWidth={4} />
        <Path d="M110 0 L170 100" stroke={colors.white} strokeWidth={7} />
        <Path d="M240 0 L220 100" stroke={colors.white} strokeWidth={6} />
        <Path d="M0 20 L320 90" stroke={colors.white} strokeWidth={3} />
        <Path d="M60 100 L90 0" stroke={colors.white} strokeWidth={3} />
      </Svg>
      <View style={styles.shadow}>
        <PingRing color={colors.ordMapPinShadow} radius={s(12)} />
      </View>
      <Bounce style={styles.pin}>
        <Icon name="mapPin" size={30} color="white" fill={colors.ordMapPin} strokeWidth={1.4} />
      </Bounce>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: {
    marginTop: s(10),
    height: s(90),
    borderRadius: s(12),
    overflow: 'hidden',
    backgroundColor: colors.ordMapBg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pin: { position: 'absolute', left: '50%', top: s(18), marginLeft: -s(14) },
  shadow: { position: 'absolute', left: '50%', top: s(52), marginLeft: -s(12), width: s(24), height: s(10) },
}));
