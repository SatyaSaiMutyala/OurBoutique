import { Image, View } from 'react-native';
import { FadeInUp } from '../../../components/animations';
import { BrandCard, ProductCard, RatingLine, TagChip } from '../../../components/brand';
import { AppText, Icon } from '../../../components/common';
import { ResponsiveGrid } from '../../../components/layout';
import { boutiqueAbout, boutiqueInfo, boutiqueReviews } from '../../../data/boutiqueInfo';
import type { Product } from '../../../data/shop';
import { brand, createStyles } from '../../../theme';
import type { Boutique } from '../../../types/models';

/** Reviews tab — rating summary + review cards. */
export function ReviewsPanel({ boutique: b }: { boutique: Boutique }) {
  const styles = useStyles();
  return (
    <View style={styles.panel}>
      <RatingLine rating={b.rating} reviews={b.reviews} />
      {boutiqueReviews.map((r, i) => (
        <FadeInUp key={r.id} index={i + 1}>
          <BrandCard style={styles.review}>
            <View style={styles.row}>
              <Image source={r.avatar} style={styles.avatar} />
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
  avatar: { width: s(38), height: s(38), borderRadius: s(19) },
  stars: { flexDirection: 'row', gap: s(2) },
  reviewText: { marginTop: s(8) },
  owner: { flexDirection: 'row', alignItems: 'center', gap: s(12), padding: s(12), borderRadius: s(14) },
  ownerAvatar: { width: s(48), height: s(48), borderRadius: s(24), borderWidth: 2, borderColor: brand.pinkCard },
  fact: { flexDirection: 'row', justifyContent: 'space-between', gap: s(12), paddingVertical: s(10) },
  factDivider: { borderTopWidth: 1, borderTopColor: brand.divider },
  factValue: { flex: 1 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: s(8) },
}));
