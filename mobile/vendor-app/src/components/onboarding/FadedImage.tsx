import { useId } from 'react';
import type { ImageSourcePropType } from 'react-native';
import Svg, { Defs, Image, Mask, RadialGradient, Rect, Stop } from 'react-native-svg';
import { colors } from '../../theme';

export type FadedImageProps = {
  source: ImageSourcePropType;
  width: number;
  height: number;
  /** Radial mask radius as a fraction of the box (design: 60%). */
  spread?: number;
  /** Where the fade starts, 0–1 of the radius (design: 70%). */
  solidUntil?: number;
  accessibilityLabel?: string;
};

/**
 * Photo whose edges dissolve into the background
 * (design: mask-image: radial-gradient(60% 60% at 50% 50%, #000 70%, transparent 100%)).
 */
export function FadedImage({ source, width, height, spread = 0.6, solidUntil = 0.7, accessibilityLabel }: FadedImageProps) {
  const id = useId().replace(/:/g, '');
  const gradientId = `fade-${id}`;
  const maskId = `mask-${id}`;
  const r = `${spread * 100}%`;

  return (
    <Svg width={width} height={height} accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
      <Defs>
        <RadialGradient id={gradientId} cx="50%" cy="50%" rx={r} ry={r} fx="50%" fy="50%">
          <Stop offset={solidUntil} stopColor={colors.white} stopOpacity={1} />
          <Stop offset="1" stopColor={colors.white} stopOpacity={0} />
        </RadialGradient>
        <Mask id={maskId} x="0" y="0" width={width} height={height} maskUnits="userSpaceOnUse">
          <Rect x="0" y="0" width={width} height={height} fill={`url(#${gradientId})`} />
        </Mask>
      </Defs>
      <Image href={source} x="0" y="0" width={width} height={height} preserveAspectRatio="xMidYMid slice" mask={`url(#${maskId})`} />
    </Svg>
  );
}
