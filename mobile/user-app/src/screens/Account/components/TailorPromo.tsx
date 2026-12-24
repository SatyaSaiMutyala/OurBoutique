import { View } from 'react-native';
import { images } from '../../../assets/images';
import { FadedPhoto, PillButton } from '../../../components/brand';
import { AppText, GradientView } from '../../../components/common';
import { brand, brandGradients, colors, createStyles } from '../../../theme';

/** "Need something stitched?" pink hero with the tailoring photo and a Book Tailor pill. */
export function TailorPromo({ onPress }: { onPress: () => void }) {
  const styles = useStyles();
  return (
    <View style={styles.shadow}>
      <GradientView gradient={brandGradients.heroPink} style={styles.card}>
        <FadedPhoto source={images.v2.tailorBanner} width="50%" />
        <View style={styles.text}>
          <AppText family="serif" size={19} weight="bold" letterSpacing={-0.2} color={brand.heading} accessibilityRole="header">
            Need something stitched?
          </AppText>
          <AppText size={12.5} lineHeight={17} color={brand.textMuted} style={styles.sub}>
            Our tailor visits your home and takes your measurements.
          </AppText>
          <PillButton title="Book Tailor" size="sm" onPress={onPress} />
        </View>
      </GradientView>
    </View>
  );
}

const useStyles = createStyles(({ s, shadows }) => ({
  shadow: { borderRadius: s(16), backgroundColor: colors.surface, ...shadows.brandCard },
  card: { minHeight: s(132), overflow: 'hidden', borderRadius: s(16), borderWidth: 1, borderColor: brand.cardBorder },
  text: { paddingVertical: s(16), paddingHorizontal: s(14), maxWidth: '62%' },
  sub: { marginTop: s(4), marginBottom: s(12) },
}));
