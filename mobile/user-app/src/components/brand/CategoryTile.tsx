import { Image, View, type ImageSourcePropType } from 'react-native';
import { brand, createStyles } from '../../theme';
import { AppText } from '../common/AppText';
import { PressableScale } from '../common/PressableScale';

/** Square category photo with its name on a soft strip ("Customise by Category", "Shop by Category"). */
export function CategoryTile({ name, image, onPress }: { name: string; image: ImageSourcePropType; onPress: () => void }) {
  const styles = useStyles();
  return (
    <PressableScale onPress={onPress} accessibilityLabel={name} style={styles.shadow}>
      <View style={styles.clip}>
        <Image source={image} style={styles.image} resizeMode="cover" />
        <View style={styles.strip}>
          <AppText size={13.5} weight="medium" color={brand.text} align="center" numberOfLines={1} maxFontSizeMultiplier={1.1}>
            {name}
          </AppText>
        </View>
      </View>
    </PressableScale>
  );
}

const useStyles = createStyles(({ s, shadows }) => ({
  shadow: { borderRadius: s(12), backgroundColor: brand.tileBg, ...shadows.brandCard },
  clip: { borderRadius: s(12), overflow: 'hidden' },
  image: { width: '100%', height: undefined, aspectRatio: 1 / 0.97 },
  strip: { paddingTop: s(7), paddingHorizontal: s(4), paddingBottom: s(8), backgroundColor: brand.tileStrip },
}));
