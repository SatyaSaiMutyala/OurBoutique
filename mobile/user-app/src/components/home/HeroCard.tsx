import { Image, View } from 'react-native';
import { images } from '../../assets/images';
import { brand, brandGradients, createStyles } from '../../theme';
import { FadeInUp } from '../animations';
import { PillButton } from '../brand';
import { AppText, GradientView } from '../common';

export type HeroCardProps = {
  ctaLabel: string;
  onPress: () => void;
  /** "Book Tailor ⊙→" has the arrow in a ring; "Explore Now →" a plain arrow. */
  ringIcon?: boolean;
};

/**
 * Peach hero "Discover • Book • Shop / Your Complete Fashion Destination".
 * The model's head rises above the card into the logo bar (the photo is a cut-out PNG).
 */
export function HeroCard({ ctaLabel, onPress, ringIcon }: HeroCardProps) {
  const styles = useStyles();
  const dot = (
    <AppText size={13.5} color={brand.plum}>
      {'  •  '}
    </AppText>
  );
  return (
    <View style={styles.root}>
      <FadeInUp>
        <GradientView gradient={brandGradients.heroPeach} style={styles.card}>
          <AppText family="serif" italic size={13.5} color={brand.text} maxFontSizeMultiplier={1.1}>
            Discover{dot}Book{dot}Shop
          </AppText>
          <AppText family="serif" weight="bold" size={19.5} lineHeight={22} letterSpacing={-0.2} color={brand.heading} maxFontSizeMultiplier={1.1} style={styles.title}>
            {'Your Complete\nFashion Destination'}
          </AppText>
          <AppText size={12} color={brand.plum} maxFontSizeMultiplier={1.1} style={styles.sub}>
            Tailoring | Dresses | Boutiques
          </AppText>
          <PillButton title={ctaLabel} onPress={onPress} ringIcon={ringIcon} size="sm" height={30} paddingHorizontal={13} gap={14} style={styles.cta} />
        </GradientView>
      </FadeInUp>
      <View pointerEvents="none" style={styles.photoWrap}>
        <FadeInUp index={1}>
          <Image source={images.v2.heroModel} style={styles.photo} resizeMode="cover" accessibilityLabel="Smiling woman in a purple embroidered kurta" />
        </FadeInUp>
      </View>
    </View>
  );
}

const useStyles = createStyles(({ s, shadows }) => ({
  root: { marginTop: s(6) },
  card: {
    height: s(142),
    borderRadius: s(14),
    borderWidth: 1,
    borderColor: '#F6E1D6',
    paddingTop: s(14),
    paddingLeft: s(16),
    ...shadows.brandCard,
  },
  title: { marginTop: s(4) },
  sub: { marginTop: s(5) },
  cta: { marginTop: s(9) },
  photoWrap: { position: 'absolute', right: 0, bottom: 0 },
  photo: { width: s(180), height: s(186) },
}));
