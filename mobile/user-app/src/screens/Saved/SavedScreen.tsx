import { View } from 'react-native';
import { TailorRow } from '../../components/boutiques';
import { EmptyState, PillButton, ProductCard } from '../../components/brand';
import { AppText } from '../../components/common';
import { Shimmer, ShimmerGroup } from '../../components/feedback/Shimmer';
import { TailorRowSkeleton } from '../../components/feedback/skeletons';
import { AppHeader, ResponsiveGrid, Screen } from '../../components/layout';
import { boutiques as allBoutiques, useBoutiqueCatalogue } from '../../data/boutiques';
import { products as allProducts } from '../../data/shop';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { useAccount, useShop } from '../../store';
import { brand, createStyles } from '../../theme';

const plural = (n: number, one: string, many: string) => (n ? `${n} ${n === 1 ? one : many}` : '');

/** "Saved": dresses hearted on product screens and boutiques saved on boutique screens. */
export default function SavedScreen({ navigation }: RootStackScreenProps<'Saved'>) {
  const styles = useStyles();
  const { wishlist } = useShop();
  const { savedBoutiqueIds, savedLoading } = useAccount();
  useBoutiqueCatalogue();
  const products = wishlist.flatMap(id => allProducts.find(p => p.id === id) ?? []);
  const boutiques = savedBoutiqueIds.flatMap(id => allBoutiques.find(b => b.id === id) ?? []);
  const subtitle = [plural(products.length, 'dress', 'dresses'), plural(boutiques.length, 'boutique', 'boutiques')].filter(Boolean).join(' · ');

  return (
    <Screen header={<AppHeader title="Saved" subtitle={subtitle || undefined} />} tabBar={Routes.Account} contentStyle={styles.content}>
      {products.length ? (
        <View style={styles.section}>
          {boutiques.length ? (
            <AppText family="serif" weight="bold" size={18} color={brand.heading} style={styles.title}>
              Saved dresses
            </AppText>
          ) : null}
          <ResponsiveGrid columns={{ phone: 2, tablet: 3 }} gap={12}>
            {products.map(p => (
              <ProductCard key={p.id} product={p} />
            ))}
          </ResponsiveGrid>
        </View>
      ) : null}

      {savedLoading && !boutiques.length ? (
        <ShimmerGroup label="Loading saved boutiques">
          <Shimmer w={150} h={16} r={6} style={styles.title} />
          <TailorRowSkeleton />
          <TailorRowSkeleton divider />
        </ShimmerGroup>
      ) : boutiques.length ? (
        <View>
          <AppText family="serif" weight="bold" size={18} color={brand.heading} style={styles.title}>
            Saved boutiques
          </AppText>
          {boutiques.map((b, i) => (
            <TailorRow
              key={b.id}
              boutique={b}
              divider={i > 0}
              onOpen={() => navigation.navigate(Routes.BoutiqueDetail, { boutiqueId: b.id })}
              onBook={() => navigation.navigate(Routes.BoutiqueDetail, { boutiqueId: b.id, tab: 'Services' })}
            />
          ))}
        </View>
      ) : null}

      {!products.length && !savedLoading ? (
        <EmptyState
          icon="heart"
          title="No saved dresses yet"
          message={boutiques.length ? 'Tap the heart on any dress to keep it here for later.' : 'Tap the heart on any dress or boutique to keep it here for later.'}
        >
          <PillButton title="Browse dresses" onPress={() => navigation.navigate(Routes.ShopCategory, { categoryId: 'all' })} />
        </EmptyState>
      ) : null}
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  content: { paddingTop: s(4), paddingHorizontal: s(brand.gutter), paddingBottom: s(24) },
  section: { marginBottom: s(20) },
  title: { marginTop: s(6), marginBottom: s(10) },
}));
