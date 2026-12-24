import { Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { images } from '../../../assets/images';
import { FadeInUp, Float } from '../../../components/animations';
import { AppText, GradientView } from '../../../components/common';
import { useResponsive } from '../../../hooks/useResponsive';
import { brand, brandGradients, createStyles } from '../../../theme';

/** hero-model.png is 180 × 186. */
const PHOTO_RATIO = 180 / 186;

/** Pink hero in the look of the website: logo, serif headline and the model photo. */
export function SplashHero() {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { s, width, height, select } = useResponsive();

  // Sized from the available height so the whole splash fits on short phones; capped on tablets.
  const maxHeight = select({ phone: s(320), tablet: s(340), largeTablet: s(360) });
  const photoHeight = Math.min(Math.max(s(190), Math.min(maxHeight, height * 0.38)), (width - s(40)) / PHOTO_RATIO);

  return (
    <GradientView gradient={brandGradients.heroPink} style={[styles.root, { paddingTop: insets.top + s(18) }]}>
      <FadeInUp style={styles.head}>
        <Image source={images.v2.logo} style={styles.logo} resizeMode="contain" accessibilityLabel="My Style Boutique" />
        <AppText family="serif" italic size={14} color={brand.text} align="center" style={styles.kicker}>
          Discover · Book · Shop
        </AppText>
        <AppText family="serif" weight="bold" size={27} lineHeight={32} letterSpacing={-0.3} color={brand.heading} align="center" accessibilityRole="header">
          {'Your Complete\nFashion Destination'}
        </AppText>
      </FadeInUp>
      <Float>
        <Image
          source={images.v2.heroModel}
          style={{ width: photoHeight * PHOTO_RATIO, height: photoHeight }}
          resizeMode="cover"
          accessibilityLabel="Smiling woman in a purple embroidered kurta"
        />
      </Float>
    </GradientView>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { alignItems: 'center', overflow: 'hidden', paddingBottom: s(14) },
  head: { alignItems: 'center', paddingHorizontal: s(14) },
  logo: { width: s(210), height: s(88) },
  kicker: { marginTop: s(8), marginBottom: s(4) },
}));
