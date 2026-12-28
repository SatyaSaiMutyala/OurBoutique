import { Image, type ImageSourcePropType, type StyleProp, type ImageStyle } from 'react-native';
import { colors } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';

export type AvatarProps = {
  /** Empty until the customer has a photo: the pink circle shows. */
  source?: ImageSourcePropType;
  /** Design size in px. */
  size?: number;
  /** Ring around the photo (e.g. rgba(255,255,255,0.7) on gradient headers). */
  borderColor?: string;
  borderWidth?: number;
  /** Corner radius in px; defaults to fully round. */
  radius?: number;
  style?: StyleProp<ImageStyle>;
};

export function Avatar({ source, size = 40, borderColor, borderWidth = 2, radius, style }: AvatarProps) {
  const { s } = useResponsive();
  const px = s(size);
  return (
    <Image
      source={source}
      style={[
        {
          width: px,
          height: px,
          borderRadius: radius !== undefined ? s(radius) : px / 2,
          backgroundColor: colors.tintPink,
          borderColor,
          borderWidth: borderColor ? borderWidth : 0,
        },
        style,
      ]}
    />
  );
}
