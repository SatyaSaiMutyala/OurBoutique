import { StyleSheet } from 'react-native';
import Svg, { Defs, Pattern, Rect } from 'react-native-svg';
import { colors } from '../../../theme';

/**
 * Faint satin texture over the splash gradient
 * (design: repeating-linear-gradient(115deg, rgba(255,255,255,0.025) 0 2px, transparent 2px 9px)).
 */
export function DiagonalStripes() {
  return (
    <Svg pointerEvents="none" style={StyleSheet.absoluteFill} width="100%" height="100%">
      <Defs>
        <Pattern id="splash-stripes" patternUnits="userSpaceOnUse" width={9} height={9} patternTransform="rotate(25)">
          <Rect x={0} y={0} width={2} height={9} fill={colors.onbSplashStripe} />
        </Pattern>
      </Defs>
      <Rect x={0} y={0} width="100%" height="100%" fill="url(#splash-stripes)" />
    </Svg>
  );
}
