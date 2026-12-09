import { View } from 'react-native';
import { colors, createStyles } from '../../../theme';
import { useResponsive } from '../../../hooks/useResponsive';
import { images } from '../../../assets/images';
import { AppText, Icon } from '../../../components/common';
import { FadeInUp, Float, PulseRing } from '../../../components/animations';
import { FadedImage } from '../../../components/onboarding';

/** Design photo: 270 × 266; ring: 240px. */
const IMAGE_RATIO = 270 / 266;
const RING_RATIO = 240 / 266;
/** Ring centre sits ~39px above the photo centre in the design. */
const RING_OFFSET_RATIO = 39 / 266;

/** Floating dress-form photo with a pulsing ring, serif brand name and PARTNER chip. */
export function SplashHero() {
  const styles = useStyles();
  const { s, height, width } = useResponsive();

  // Fit short phones: shrink the photo with the available height, never wider than the screen.
  const imageHeight = Math.max(s(170), Math.min(s(266), height * 0.32));
  const imageWidth = Math.min(imageHeight * IMAGE_RATIO, width - s(40));
  const ringSize = imageHeight * RING_RATIO;
  const ringTop = imageHeight / 2 - imageHeight * RING_OFFSET_RATIO - ringSize / 2;

  return (
    <View style={styles.root}>
      <View style={styles.imageWrap}>
        <PulseRing
          style={[
            styles.ring,
            { top: ringTop, width: ringSize, height: ringSize, borderRadius: ringSize / 2, marginLeft: -ringSize / 2 },
          ]}
        />
        <Float>
          <FadedImage
            source={images.brand.partnerHero}
            width={imageWidth}
            height={imageHeight}
            accessibilityLabel="Pink dress on a dress form"
          />
        </Float>
      </View>

      <FadeInUp index={2}>
        <AppText family="serif" weight="medium" size={36} color="white" align="center" numberOfLines={1} adjustsFontSizeToFit style={styles.title}>
          My Style Boutique
        </AppText>
      </FadeInUp>

      <FadeInUp index={3} style={styles.chip}>
        <Icon name="scissors" size={15} color="confetti" strokeWidth={2} />
        <AppText size={14} weight="bold" color="onbChipText" letterSpacing={1}>
          PARTNER
        </AppText>
      </FadeInUp>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: s(20), paddingVertical: s(16) },
  imageWrap: { alignItems: 'center' },
  ring: { position: 'absolute', left: '50%', borderWidth: 2, borderColor: colors.onbSplashRing },
  title: { marginTop: s(6) },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(6),
    marginTop: s(8),
    paddingVertical: s(6),
    paddingHorizontal: s(14),
    borderRadius: s(16),
    backgroundColor: colors.onbChipBg,
  },
}));
