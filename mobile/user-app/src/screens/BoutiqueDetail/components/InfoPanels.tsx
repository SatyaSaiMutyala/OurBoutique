import { useEffect, useRef } from 'react';
import { Animated, Image, View } from 'react-native';
import { FadeInUp } from '../../../components/animations';
import { BrandCard, PillButton, ProductCard, RatingLine, TagChip } from '../../../components/brand';
import { AppText, Icon } from '../../../components/common';
import { ResponsiveGrid } from '../../../components/layout';
import { boutiqueAbout, boutiqueInfo } from '../../../data/boutiqueInfo';
import { useBoutiqueReviews } from '../../../hooks/useBoutiqueReviews';
import type { Product } from '../../../data/shop';
import { brand, colors, createStyles } from '../../../theme';
import type { Boutique } from '../../../types/models';

/** Grey review outlines that softly fade in and out while the reviews load. */
function ReviewShimmer() {
  const styles = useStyles();
  const v = useRef(new Animated.Value(0.45)).current;
  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 650, useNativeDriver: true }),
        Animated.timing(v, { toValue: 0.45, duration: 650, useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [v]);
  return (
    <View accessibilityLabel="Loading reviews" accessibilityRole="progressbar" style={styles.shimmerList}>
      {[0, 1].map(i => (
        <Animated.View key={i} style={[styles.shimmer, { opacity: v }]} />
      ))}
    </View>
  );
}

/** Reviews tab — rating summary + review cards (GET /boutiques/:id/reviews, "Show more" for the next 15). */
export function ReviewsPanel({ boutique: b }: { boutique: Boutique }) {
  const styles = useStyles();
  const { reviews, loading, failed, retry, rating, label, hasMore, loadingMore, loadMore } = useBoutiqueReviews(b.id);
  return (
    <View style={styles.panel}>
      <RatingLine rating={rating ?? b.rating} reviews={label ?? b.reviews} />
      {loading ? (
        <ReviewShimmer />
      ) : failed ? (
        <View style={styles.note}>
          <AppText size={13.5} color={brand.textMuted} align="center">
            We couldn’t load the reviews.
          </AppText>
          <PillButton title="Try again" variant="outline" size="sm" onPress={() => { retry(); }} />
        </View>
      ) : reviews.length ? (
        <>
          {reviews.map((r, i) => (
            <FadeInUp key={r.id} index={Math.min(i + 1, 9)}>
              <BrandCard style={styles.review}>
                <View style={styles.row}>
                  <View style={styles.avatar}>
                    <AppText size={13.5} weight="bold" color={brand.magenta}>
                      {r.initials}
                    </AppText>
                  </View>
                  <View>
                    <AppText size={14.5} weight="bold" color={brand.heading}>
                      {r.name}
                    </AppText>
                    <View accessible accessibilityLabel={`${r.rating} out of 5 stars`} style={styles.stars}>
                      {Array.from({ length: r.rating }, (_, k) => (
                        <Icon key={k} name="star" size={12} color={brand.star} fill={brand.star} strokeWidth={1} />
                      ))}
                    </View>
                  </View>
                </View>
                <AppText size={13.5} lineHeight={19} color={brand.text} style={styles.reviewText}>
                  {r.text}
                </AppText>
              </BrandCard>
            </FadeInUp>
          ))}
          {hasMore ? <PillButton title={loadingMore ? 'Loading…' : 'Show more reviews'} variant="outline" disabled={loadingMore} onPress={loadMore} /> : null}
        </>
      ) : (
        <AppText size={13.5} color={brand.textMuted} align="center" style={styles.note}>
          No reviews yet — be the first after your order is delivered.
        </AppText>
      )}
    </View>
  );
}

/** Shop tab — ready-made dresses of this boutique. */
export function ShopPanel({ products }: { products: Product[] }) {
  const styles = useStyles();
  return (
    <View style={styles.panel}>
      <ResponsiveGrid columns={{ phone: 2, tablet: 3 }} gap={12}>
        {products.map((p, i) => (
          <FadeInUp key={p.id} index={Math.min(i + 1, 9)}>
            <ProductCard product={p} />
          </FadeInUp>
        ))}
      </ResponsiveGrid>
    </View>
  );
}

/** About tab — owner, address, track record and specialities. */
export function AboutPanel({ boutique: b }: { boutique: Boutique }) {
  const styles = useStyles();
  const info = boutiqueInfo(b.id);
  return (
    <View style={styles.panel}>
      <BrandCard style={styles.owner}>
        <Image source={info.ownerAvatar} style={styles.ownerAvatar} />
        <View>
          <AppText size={15.5} weight="bold" color={brand.heading}>
            {info.owner}
          </AppText>
          <AppText size={13} color={brand.textMuted}>
            Owner · Verified Tailor
          </AppText>
        </View>
      </BrandCard>
      <View>
        {boutiqueAbout(b).map((r, i) => (
          <View key={r.label} style={[styles.fact, i > 0 && styles.factDivider]}>
            <AppText size={13.5} color={brand.textMuted}>
              {r.label}
            </AppText>
            <AppText size={13.5} weight="semibold" color={brand.text} align="right" style={styles.factValue}>
              {r.value}
            </AppText>
          </View>
        ))}
      </View>
      <View style={styles.tags}>
        {b.tags.map(t => (
          <TagChip key={t} label={t} />
        ))}
      </View>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  panel: { paddingVertical: s(14), paddingHorizontal: s(brand.gutter), gap: s(12) },
  review: { padding: s(14), borderRadius: s(14) },
  row: { flexDirection: 'row', alignItems: 'center', gap: s(10) },
  avatar: { width: s(38), height: s(38), borderRadius: s(19), alignItems: 'center', justifyContent: 'center', backgroundColor: colors.tintPink },
  note: { alignItems: 'center', gap: s(10), paddingVertical: s(18) },
  shimmerList: { gap: s(12) },
  shimmer: { height: s(96), borderRadius: s(14), backgroundColor: colors.surfaceDisabled },
  stars: { flexDirection: 'row', gap: s(2) },
  reviewText: { marginTop: s(8) },
  owner: { flexDirection: 'row', alignItems: 'center', gap: s(12), padding: s(12), borderRadius: s(14) },
  ownerAvatar: { width: s(48), height: s(48), borderRadius: s(24), borderWidth: 2, borderColor: brand.pinkCard },
  fact: { flexDirection: 'row', justifyContent: 'space-between', gap: s(12), paddingVertical: s(10) },
  factDivider: { borderTopWidth: 1, borderTopColor: brand.divider },
  factValue: { flex: 1 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: s(8) },
}));
