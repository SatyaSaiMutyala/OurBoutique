import { Image, View, type DimensionValue, type ImageSourcePropType } from 'react-native';
import { colors, createStyles } from '../../theme';
import { GradientView } from '../common/GradientView';

export type FadedPhotoProps = {
  source: ImageSourcePropType;
  /** Share of the card the photo covers, from the right edge. */
  width: DimensionValue;
  /** Card colour the photo's left edge melts into. */
  fade?: string;
  /** Keep the top of the photo (faces) instead of its middle. */
  top?: boolean;
};

/** Decorative photo filling the right side of a hero card, its left edge fading into the card. */
export function FadedPhoto({ source, width, fade = '#FAE0EC', top }: FadedPhotoProps) {
  const styles = useStyles();
  return (
    <View pointerEvents="none" style={[styles.root, { width }]}>
      <Image source={source} resizeMode="cover" style={top ? styles.top : styles.fill} accessible={false} />
      <GradientView gradient={{ colors: [fade, `${fade}00`], angle: 90 }} style={styles.fade} />
    </View>
  );
}

const useStyles = createStyles(() => ({
  root: { position: 'absolute', top: 0, right: 0, bottom: 0, overflow: 'hidden', backgroundColor: colors.transparent },
  fill: { width: '100%', height: '100%' },
  /** Taller than the card, pinned to its top. */
  top: { width: '100%', height: '125%' },
  fade: { position: 'absolute', top: 0, left: 0, bottom: 0, width: '30%' },
}));
