import { ScrollView } from 'react-native';
import { FadeInUp } from '../../components/animations';
import { EmptyState, PillButton, ProductCard } from '../../components/brand';
import { AppText, PressableScale } from '../../components/common';
import { AppHeader, ResponsiveGrid, Screen } from '../../components/layout';
import { findShopCategory, productsIn, shopCategories } from '../../data/shop';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { brand, createStyles } from '../../theme';

const ALL = 'all';

/** Product grid of a dress category with the category switcher under the title. `all` = every dress. */
export default function ShopCategoryScreen({ navigation, route }: RootStackScreenProps<'ShopCategory'>) {
  const styles = useStyles();
  const { categoryId } = route.params;
  const isAll = categoryId === ALL;
  const category = isAll ? undefined : findShopCategory(categoryId);
  const select = (id: string) => navigation.setParams({ categoryId: id });
  // Read at render: the admin can rename or hide a category.
  const chips = [{ id: ALL, name: 'All' }, ...shopCategories.map(c => ({ id: c.id as string, name: c.name }))];

  if (!isAll && !category) {
    return (
      <Screen header={<AppHeader title="Category not found" />} tabBar={Routes.Shop}>
        <EmptyState icon="hanger" title="We couldn’t find that category" message="It may have moved. Browse all our dresses instead.">
          <PillButton title="Browse all dresses" onPress={() => select(ALL)} />
        </EmptyState>
      </Screen>
    );
  }

  const viewAll = (
    <PressableScale onPress={() => select(ALL)} accessibilityLabel="View All" hitSlop={8}>
      <AppText size={16} color="#8E4A88">
        View All
      </AppText>
    </PressableScale>
  );

  return (
    <Screen
      tabBar={Routes.Shop}
      contentStyle={styles.content}
      header={
        <AppHeader title={category ? category.name : 'Shop by Category'} right={isAll ? undefined : viewAll}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
            {chips.map(c => {
              const on = c.id === categoryId;
              return (
                <PressableScale key={c.id} onPress={() => select(c.id)} accessibilityLabel={c.name} accessibilityState={{ selected: on }} style={[styles.chip, on && styles.chipOn]}>
                  <AppText size={13} weight={on ? 'semibold' : 'medium'} color={on ? 'white' : brand.tagText}>
                    {c.name}
                  </AppText>
                </PressableScale>
              );
            })}
          </ScrollView>
        </AppHeader>
      }
    >
      <ResponsiveGrid columns={{ phone: 2, tablet: 3, largeTablet: 4 }} gap={12}>
        {productsIn(category?.id).map((p, i) => (
          <FadeInUp key={p.id} index={Math.min(i + 1, 9)}>
            <ProductCard product={p} />
          </FadeInUp>
        ))}
      </ResponsiveGrid>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  content: { paddingTop: s(2), paddingHorizontal: s(brand.gutter), paddingBottom: s(24) },
  chips: { paddingTop: s(2), paddingHorizontal: s(14), paddingBottom: s(10), gap: s(8) },
  chip: { height: s(32), paddingHorizontal: s(14), borderRadius: 999, backgroundColor: brand.tagBg, justifyContent: 'center' },
  chipOn: { backgroundColor: brand.plum },
}));
