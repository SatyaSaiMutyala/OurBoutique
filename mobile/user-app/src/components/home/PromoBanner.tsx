import { useState } from 'react';
import { Image, View, type ImageSourcePropType } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { colors, createStyles } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';
import { AppText, GradientView, Icon, PressableScale } from '../common';
import { FadeInUp, Shine } from '../animations';

/** Deep plum ink used for text on the pink promo gradient. */
const PROMO_INK = colors.promoInk;
/** Promo gradient colour at the image edge — used to fade the photo in (replaces CSS mask-image). */
const PROMO_EDGE = 'rgba(244,186,204,1)';

export type PromoSlide = {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  image: ImageSourcePropType;
};

export type PromoBannerProps = {
  slides: PromoSlide[];
  onPress?: (slide: PromoSlide) => void;
};

/** Pink promo carousel card ("Fastrack Stitching") with page dots. */
export function PromoBanner({ slides, onPress }: PromoBannerProps) {
  const styles = useStyles();
  const { s, select } = useResponsive();
  const [active] = useState(0);
  const slide = slides[active];
  const height = s(128);
  const imageWidth = s(select({ phone: 110, tablet: 160 }));

  return (
    <FadeInUp index={3}>
      <GradientView gradient="promoPink" style={[styles.root, { height }]}>
        <Image source={slide.image} resizeMode="cover" style={[styles.image, { width: imageWidth, height }]} />
        <LinearGradient
          pointerEvents="none"
          colors={[PROMO_EDGE, 'rgba(244,186,204,0)']}
          locations={[0, 0.35]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={[styles.image, { width: imageWidth, height }]}
        />
        <View style={styles.content}>
          <AppText family="serif" weight="semibold" size={20} color={PROMO_INK}>
            {slide.title}
          </AppText>
          <AppText size={13.5} color={PROMO_INK}>
            {slide.subtitle}
          </AppText>
          <PressableScale onPress={() => onPress?.(slide)} accessibilityLabel={slide.ctaLabel} style={styles.ctaWrap}>
            <GradientView gradient="button" style={styles.cta}>
              <Icon name="zap" size={14} color="white" strokeWidth={2.2} />
              <AppText size={13} weight="bold" color="white">
                {slide.ctaLabel}
              </AppText>
            </GradientView>
          </PressableScale>
        </View>
        <View style={styles.dots} pointerEvents="none">
          {slides.length > 0 &&
            [0, 1, 2].map(i => <View key={i} style={[styles.dot, i === active && styles.dotActive]} />)}
        </View>
        <Shine />
      </GradientView>
    </FadeInUp>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { marginTop: s(8), overflow: 'hidden' },
  image: { position: 'absolute', right: 0, top: 0 },
  content: { padding: s(16) },
  ctaWrap: { alignSelf: 'flex-start', marginTop: s(10) },
  cta: { flexDirection: 'row', alignItems: 'center', gap: s(6), paddingVertical: s(7), paddingHorizontal: s(12), borderRadius: s(8) },
  dots: { position: 'absolute', bottom: s(8), left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: s(4) },
  dot: { width: s(4), height: s(4), borderRadius: s(2), backgroundColor: colors.white60 },
  dotActive: { width: s(16), backgroundColor: colors.white },
}));
