import { StyleSheet } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

/** Map palette from the design's inline SVG (not part of the brand tokens). */
export const MAP_COLORS = {
  ground: '#EBEEE8',
  park: '#DCE8D4',
  water: '#D7E5F1',
  road: '#FFFFFF',
  highway: '#F4D27A',
} as const;

/** Map canvas from the design (390 × 360), stretched to cover its container. */
export function MapIllustration() {
  return (
    <Svg style={StyleSheet.absoluteFill} viewBox="0 0 390 360" preserveAspectRatio="xMidYMid slice">
      <Rect width="390" height="360" fill={MAP_COLORS.ground} />
      <Rect x="20" y="70" width="110" height="70" fill={MAP_COLORS.park} />
      <Rect x="250" y="210" width="120" height="90" fill={MAP_COLORS.park} />
      <Rect x="150" y="250" width="70" height="60" fill={MAP_COLORS.water} />
      <Path d="M0 200 L390 150" stroke={MAP_COLORS.road} strokeWidth={16} />
      <Path d="M0 200 L390 150" stroke={MAP_COLORS.highway} strokeWidth={6} />
      <Path d="M140 0 L210 360" stroke={MAP_COLORS.road} strokeWidth={12} />
      <Path d="M300 0 L270 360" stroke={MAP_COLORS.road} strokeWidth={8} />
      <Path d="M0 90 L390 300" stroke={MAP_COLORS.road} strokeWidth={5} />
      <Path d="M60 360 L100 0" stroke={MAP_COLORS.road} strokeWidth={5} />
    </Svg>
  );
}
