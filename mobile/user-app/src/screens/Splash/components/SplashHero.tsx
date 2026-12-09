import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, createStyles } from '../../../theme';
import { useResponsive } from '../../../hooks/useResponsive';
import { images } from '../../../assets/images';
import { AppText, GradientView } from '../../../components/common';
import { FadeInUp, Float } from '../../../components/animations';
import { PulseRing } from '../../../components/animations';
import { FadedImage } from './FadedImage';

/** rgba(255,255,255,0.25) — splash ring border (not in theme/colors.ts). */
const RING_BORDER = colors.white25;
/** rgba(255,255,255,0.05) — large translucent blob bottom-left (not in theme/colors.ts). */
const BLOB = colors.white05;

/** Design image: 330 × 300. */
const IMAGE_RATIO = 330 / 300;

/** Brand gradient hero: script title, tagline and the floating gown photo with a pulsing ring. */
export function SplashHero() {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { s, width, height, select } = useResponsive();

  // Size the photo from the available height so the whole splash fits on short phones,
  // never wider than the screen and capped on tablets (no giant hero).
  const maxImageHeight = select({ phone: s(300), tablet: s(320), largeTablet: s(340) });
  const imageHeight = Math.max(s(170), Math.min(maxImageHeight, height * 0.36));
  const imageWidth = Math.min(imageHeight * IMAGE_RATIO, width - s(60));
  const ringSize = imageHeight * (200 / 300);

  return (
    <GradientView gradient="header" style={[styles.root, { paddingTop: insets.top + s(18) }]}>
      <View pointerEvents="none" style={styles.blob} />

      <FadeInUp style={styles.titleBlock}>
        <AppText
          family="script"
          size={50}
          color="white"
          align="center"
          lineHeight={62}
          numberOfLines={1}
          adjustsFontSizeToFit
          style={styles.title}
        >
          My Style Boutique
        </AppText>
        <AppText size={13} color="white" align="center" letterSpacing={3} style={styles.tagline}>
          STITCHING AT YOUR DOORSTEP
        </AppText>
      </FadeInUp>

      <View style={styles.imageWrap}>
        <PulseRing
          style={[
            styles.ring,
            { width: ringSize, height: ringSize, borderRadius: ringSize / 2, marginLeft: -ringSize / 2 },
          ]}
        />
        <Float>
          <FadedImage
            source={images.brand.splashGown}
            width={imageWidth}
            height={imageHeight}
            radius={s(24)}
            accessibilityLabel="Embroidered magenta gown on a mannequin"
          />
        </Float>
      </View>
    </GradientView>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { overflow: 'hidden', paddingBottom: s(67) },
  blob: {
    position: 'absolute',
    left: -s(80),
    top: s(300),
    width: s(260),
    height: s(260),
    borderRadius: s(130),
    backgroundColor: BLOB,
  },
  titleBlock: { alignItems: 'center', paddingHorizontal: s(12) },
  // Great Vibes needs extra line height to avoid clipping; pull it back to the design's line-height: 1.
  title: { marginVertical: -s(6) },
  tagline: { marginTop: s(6), opacity: 0.85 },
  imageWrap: { marginTop: s(14), alignItems: 'center' },
  ring: {
    position: 'absolute',
    left: '50%',
    top: -s(3),
    borderWidth: 2,
    borderColor: RING_BORDER,
  },
}));
