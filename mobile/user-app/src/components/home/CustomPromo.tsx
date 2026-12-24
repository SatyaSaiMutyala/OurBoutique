import { Image, View } from 'react-native';
import { images } from '../../assets/images';
import { useGoToTab } from '../../navigation/goToTab';
import { Routes } from '../../navigation/routes';
import { brand, brandGradients, createStyles } from '../../theme';
import { FadeInUp } from '../animations';
import { PillButton } from '../brand';
import { AppText, GradientView, Icon } from '../common';

/** Lavender "Want a Custom Dress or Blouse?" card with the mannequin ("✂ Tailoring" chip on Home only). */
export function CustomPromo({ showTag }: { showTag?: boolean }) {
  const styles = useStyles();
  const goToTab = useGoToTab();
  return (
    <FadeInUp index={3} style={styles.root}>
      <GradientView gradient={brandGradients.promoLavender} style={[styles.card, showTag ? styles.withTag : styles.noTag]}>
        <Image source={images.v2.promoMannequin} style={styles.photo} resizeMode="cover" accessibilityLabel="Embroidered purple blouse with a red saree on a mannequin" />
        {showTag ? (
          <View style={styles.tag}>
            <Icon name="scissors" size={14} color={brand.plum} strokeWidth={1.8} />
            <AppText size={11.5} color={brand.text}>
              Tailoring
            </AppText>
          </View>
        ) : null}
        <AppText family="serif" weight="bold" size={17} letterSpacing={-0.2} color={brand.heading} accessibilityRole="header" style={showTag && styles.title}>
          Want a Custom Dress or Blouse?
        </AppText>
        <AppText size={12} lineHeight={16} color={brand.text} style={styles.sub}>
          Share your design or style, and get it stitched by our boutique partners.
        </AppText>
        <PillButton title="Upload Design" onPress={() => goToTab(Routes.Tailoring)} size="sm" height={30} paddingHorizontal={15} style={styles.cta} />
      </GradientView>
    </FadeInUp>
  );
}

const useStyles = createStyles(({ s, shadows }) => ({
  root: { marginTop: s(22) },
  card: { overflow: 'hidden', borderRadius: s(14), borderWidth: 1, borderColor: brand.cardBorder, paddingHorizontal: s(14), paddingBottom: s(13), ...shadows.brandCard },
  withTag: { minHeight: s(128), paddingTop: s(8) },
  noTag: { minHeight: s(118), paddingTop: s(14) },
  photo: { position: 'absolute', right: 0, bottom: 0, top: 0, width: '40%', height: undefined },
  tag: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(5),
    height: s(22),
    paddingLeft: s(6),
    paddingRight: s(9),
    borderRadius: s(7),
    backgroundColor: brand.tagBg,
  },
  title: { marginTop: s(5) },
  sub: { marginTop: s(4), maxWidth: '62%' },
  cta: { marginTop: s(9) },
}));
