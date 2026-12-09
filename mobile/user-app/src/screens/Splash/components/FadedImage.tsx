import { useId } from 'react';
import type { ImageSourcePropType } from 'react-native';
import Svg, { Defs, Image, Mask, RadialGradient, Rect, Stop } from 'react-native-svg';
import { colors } from '../../../theme';

export type FadedImageProps = {
  source: ImageSourcePropType;
  width: number;
  height: number;
  radius: number;
  accessibilityLabel?: string;
};

/**
 * Rounded photo whose edges dissolve into the background
 * (design: mask-image: radial-gradient(70% 70% at 50% 50%, #000 60%, transparent 100%)).
 */
export function FadedImage({ source, width, height, radius, accessibilityLabel }: FadedImageProps) {
  const id = useId().replace(/:/g, '');
  const gradientId = `fade-${id}`;
  const maskId = `mask-${id}`;

  return (
    <Svg width={width} height={height} accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
      <Defs>
        <RadialGradient id={gradientId} cx="50%" cy="50%" rx="70%" ry="70%" fx="50%" fy="50%">
          <Stop offset="0.6" stopColor={colors.white} stopOpacity={1} />
          <Stop offset="1" stopColor={colors.white} stopOpacity={0} />
        </RadialGradient>
        <Mask id={maskId} x="0" y="0" width={width} height={height} maskUnits="userSpaceOnUse">
          <Rect x="0" y="0" width={width} height={height} rx={radius} ry={radius} fill={`url(#${gradientId})`} />
        </Mask>
      </Defs>
      <Image
        href={source}
        x="0"
        y="0"
        width={width}
        height={height}
        preserveAspectRatio="xMidYMid slice"
        mask={`url(#${maskId})`}
      />
    </Svg>
  );
}
