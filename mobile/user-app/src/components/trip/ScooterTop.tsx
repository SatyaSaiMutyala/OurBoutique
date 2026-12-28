import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { colors } from '../../theme';

const INK = '#2B1630';

/**
 * The boutique's scooter on the trip map, seen from above, facing north on a square: turning it by a
 * compass bearing is all it takes to face the road. Same drawing as the partner app's trip map (keep in step).
 */
export function ScooterTop({ size = 54 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" pointerEvents="none">
      {/* ground shadow */}
      <Rect x={13} y={5} width={22} height={40} rx={11} fill={INK} opacity={0.14} />
      {/* wheels, front then rear */}
      <Rect x={22} y={2} width={4} height={10} rx={2} fill={INK} />
      <Rect x={22} y={38} width={4} height={8} rx={2} fill={INK} />
      {/* deck, fairing and headlight */}
      <Rect x={19.5} y={16} width={9} height={24} rx={4} fill={colors.primaryDark} stroke={INK} strokeWidth={1.2} />
      <Path d="M18.5 20 V11.5 a5.5 5.5 0 0 1 11 0 V20 Z" fill={colors.primaryDark} stroke={INK} strokeWidth={1.2} />
      <Circle cx={24} cy={9.2} r={1.7} fill="#FFFFFF" />
      {/* handlebar */}
      <Rect x={13.5} y={14.2} width={21} height={2.6} rx={1.3} fill={INK} />
      {/* arms, then shoulders */}
      <G>
        <Rect x={15} y={16} width={3.6} height={9} rx={1.8} fill={colors.accent} transform="rotate(-14 16.8 20.5)" />
        <Rect x={29.4} y={16} width={3.6} height={9} rx={1.8} fill={colors.accent} transform="rotate(14 31.2 20.5)" />
      </G>
      <Rect x={15} y={21} width={18} height={10} rx={5} fill={colors.accent} stroke={INK} strokeWidth={1.2} />
      {/* the delivery box, and its band */}
      <Rect x={15.5} y={30} width={17} height={13} rx={2.5} fill="#F2B84B" stroke={INK} strokeWidth={1.2} />
      <Rect x={15.5} y={35.6} width={17} height={1.8} fill={colors.primaryDeep} opacity={0.5} />
      {/* helmet and visor */}
      <Circle cx={24} cy={23} r={5.4} fill="#FFFFFF" stroke={INK} strokeWidth={1.2} />
      <Path d="M20.6 23 a3.4 3.4 0 0 1 6.8 0" fill="none" stroke={INK} strokeWidth={2} />
    </Svg>
  );
}
