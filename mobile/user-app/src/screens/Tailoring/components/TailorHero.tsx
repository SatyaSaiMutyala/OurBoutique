import { Image, View } from 'react-native';
import { images } from '../../../assets/images';
import { PillButton } from '../../../components/brand';
import { AppText, GradientView } from '../../../components/common';
import { brand, brandGradients, createStyles } from '../../../theme';

/** Pink "Book a Tailor" card with the sewing-machine photo. */
export function TailorHero({ onCta }: { onCta: () => void }) {
  const styles = useStyles();
  return (
    <GradientView gradient={brandGradients.heroPink} style={styles.card}>
      <Image source={images.v2.tailorBanner} style={styles.photo} resizeMode="cover" accessibilityLabel="Sewing machine with silk fabric and a measuring tape" />
      <View style={styles.text}>
        <AppText family="serif" weight="bold" size={27} letterSpacing={-0.3} color={brand.heading} maxFontSizeMultiplier={1.1} accessibilityRole="header">
          Book a Tailor
        </AppText>
        <AppText size={13.5} color={brand.text} style={styles.sub}>
          Get your designs stitched with expert tailors
        </AppText>
        <PillButton title="Your Style Our Stitch" icon="heart" shine onPress={onCta} height={31} fontSize={12.5} paddingHorizontal={13} gap={7} style={styles.cta} />
      </View>
    </GradientView>
  );
}

const useStyles = createStyles(({ s }) => ({
  card: { overflow: 'hidden', minHeight: s(134), borderRadius: s(16), borderWidth: 1, borderColor: brand.cardBorder },
  photo: { position: 'absolute', top: 0, right: 0, bottom: 0, width: '55%', height: undefined },
  text: { paddingTop: s(16), paddingLeft: s(20), paddingBottom: s(16), maxWidth: '68%' },
  sub: { marginTop: s(6) },
  cta: { marginTop: s(12) },
}));
