import { View } from 'react-native';
import { FadeInUp } from '../../components/animations';
import { CategoryTile, ProductCard, SectionTitle } from '../../components/brand';
import { ActionCards, CustomPromo, HeroCard, TopBoutiques } from '../../components/home';
import { AppHeader, ResponsiveGrid, Screen } from '../../components/layout';
import { products, shopCategories } from '../../data/shop';
import { Routes } from '../../navigation/routes';
import type { MainTabScreenProps } from '../../navigation/types';
import { brand, createStyles } from '../../theme';


/** Shop Now tab: hero · actions · Shop by Category · custom promo · Trending Now · top boutiques. */
export default function ShopScreen({ navigation }: MainTabScreenProps<'Shop'>) {
  const styles = useStyles();
  const openCategory = (categoryId: string) => navigation.navigate(Routes.ShopCategory, { categoryId });
  // The shop's dresses as loaded (most popular first).
  const TRENDING = products.slice(0, 4);
  return (
    <Screen header={<AppHeader transparent />} scrollHeader contentStyle={styles.content}>
      <HeroCard ctaLabel="Explore Now" onPress={() => openCategory('all')} />
      <ActionCards highlight={Routes.Shop} />

      <View style={styles.section}>
        <SectionTitle title="Shop by Category" onViewAll={() => openCategory('all')} />
        <View style={styles.tiles}>
          {shopCategories.slice(0, 4).map((c, i) => (
            <FadeInUp key={c.id} index={i + 1} style={styles.tile}>
              <CategoryTile name={c.name} image={c.image} onPress={() => openCategory(c.id)} />
            </FadeInUp>
          ))}
        </View>
      </View>

      <CustomPromo />

      <View style={styles.section}>
        <SectionTitle title="Trending Now" onViewAll={() => openCategory('all')} />
        <ResponsiveGrid columns={{ phone: 2, tablet: 4 }} gap={12}>
          {TRENDING.map((p, i) => (
            <FadeInUp key={p.id} index={i + 1}>
              <ProductCard product={p} />
            </FadeInUp>
          ))}
        </ResponsiveGrid>
      </View>

      <TopBoutiques />
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  content: { paddingHorizontal: s(brand.gutter), paddingBottom: s(24) },
  section: { marginTop: s(20) },
  tiles: { flexDirection: 'row', gap: s(8) },
  tile: { flex: 1 },
}));
