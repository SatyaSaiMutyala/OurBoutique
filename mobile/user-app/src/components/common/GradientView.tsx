import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { angleToPoints, gradients, type GradientDef, type GradientName } from '../../theme';

export type GradientViewProps = {
  /** Named gradient from the theme, or a custom definition. */
  gradient?: GradientName | GradientDef;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  pointerEvents?: 'auto' | 'none' | 'box-none' | 'box-only';
};

export function GradientView({ gradient = 'header', style, children, pointerEvents }: GradientViewProps) {
  const def: GradientDef = typeof gradient === 'string' ? gradients[gradient] : gradient;
  const { start, end } = angleToPoints(def.angle);
  return (
    <LinearGradient
      colors={def.colors}
      locations={def.locations}
      start={start}
      end={end}
      style={style}
      pointerEvents={pointerEvents}
    >
      {children}
    </LinearGradient>
  );
}
