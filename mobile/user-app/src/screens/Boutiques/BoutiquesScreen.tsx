import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { AppText, Button, IconButton } from '../../components/common';
import { FadeInUp, FadeIn } from '../../components/animations';
import { GradientHeader, ResponsiveGrid, Screen } from '../../components/layout';
import { useSnackbar } from '../../components/feedback';
import { BoutiqueListItem, FilterChipsBar } from '../../components/booking';
import { boutiques, stitchingCategories } from '../../data';
import {
  boutiqueFilters,
  boutiquesOpenNow,
  defaultBoutiqueFilters,
  type BoutiqueFilterId,
} from '../../data/booking';
import { useResponsive } from '../../hooks/useResponsive';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { useAccount } from '../../store';
import { colors, createStyles } from '../../theme';
import type { Boutique } from '../../types/models';
import { BoutiqueSearchBar } from './components/BoutiqueSearchBar';

const LIST_COLUMNS = { phone: 1, tablet: 2, largeTablet: 3 };

function applyFilters(list: Boutique[], active: BoutiqueFilterId[], query: string) {
  const q = query.trim().toLowerCase();
  const result = list.filter(b => {
    if (q && !`${b.name} ${b.tagline} ${b.address}`.toLowerCase().includes(q)) return false;
    if (active.includes('fastrack') && !b.fastrack) return false;
    if (active.includes('rating') && b.rating < 4.5) return false;
    if (active.includes('visitToday') && b.visit !== 'Visit today') return false;
    if (active.includes('offers') && !b.offer) return false;
    return true;
  });
  return active.includes('sort') ? [...result].sort((a, b) => a.distanceKm - b.distanceKm) : result;
}

/**
 * All boutiques (Book tab, search, "See all"), one category (Home category tiles → that service is
 * pre-selected on the boutique page) or the saved ones (Account → Saved).
 */
export default function BoutiquesScreen({ navigation, route }: RootStackScreenProps<'Boutiques'>) {
  const styles = useStyles();
  const { select } = useResponsive();
  const { showSnackbar } = useSnackbar();
  const { selectedAddress, savedBoutiqueIds } = useAccount();
  const savedOnly = route.params?.saved ?? false;
  const category = stitchingCategories.find(c => c.id === route.params?.category);
  const [active, setActive] = useState<BoutiqueFilterId[]>(() =>
    category?.id === 'fastrack' ? [...defaultBoutiqueFilters, 'fastrack'] : defaultBoutiqueFilters,
  );
  const [query, setQuery] = useState('');

  const source = useMemo(
    () => (savedOnly ? boutiques.filter(b => savedBoutiqueIds.includes(b.id)) : boutiques),
    [savedOnly, savedBoutiqueIds],
  );
  const list = useMemo(() => applyFilters(source, active, query), [source, active, query]);
  const title = savedOnly ? 'Saved boutiques' : category && category.id !== 'fastrack' ? `${category.name} stitching` : 'Boutiques near you';
  const subtitle = savedOnly
    ? `${source.length} saved · ${selectedAddress.area}`
    : `${boutiquesOpenNow} open now · ${selectedAddress.area}`;
  const columns = select(LIST_COLUMNS);

  const toggleFilter = (id: BoutiqueFilterId) =>
    setActive(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));

  const header = (
    <>
      <GradientHeader
        title={title}
        subtitle={subtitle}
        right={
          <IconButton
            icon="mapPin"
            accessibilityLabel="Map view"
            onPress={() => showSnackbar({ message: 'Map view is coming soon', type: 'info' })}
          />
        }
      >
        <BoutiqueSearchBar value={query} onChangeText={setQuery} />
      </GradientHeader>
      <FadeIn>
        <FilterChipsBar chips={boutiqueFilters} selected={active} onToggle={toggleFilter} />
      </FadeIn>
    </>
  );

  return (
    <Screen header={header} backgroundColor={colors.surface}>
      {list.length > 0 ? (
        <ResponsiveGrid columns={LIST_COLUMNS}>
          {list.map((boutique, i) => (
            <FadeInUp key={boutique.id} index={i + 2}>
              <BoutiqueListItem
                boutique={boutique}
                divider={i >= columns}
                onPress={() =>
                  navigation.navigate(Routes.BoutiqueDetail, { boutiqueId: boutique.id, serviceId: category?.serviceId })
                }
              />
            </FadeInUp>
          ))}
        </ResponsiveGrid>
      ) : (
        <View style={styles.empty}>
          <AppText size={15} weight="bold" align="center">
            {savedOnly && source.length === 0 ? 'No saved boutiques yet' : 'No boutiques match'}
          </AppText>
          <AppText size={13} color="textMuted" align="center">
            {savedOnly && source.length === 0
              ? 'Tap the heart on a boutique to save it here.'
              : 'Try removing a filter or searching for something else.'}
          </AppText>
          {savedOnly && source.length === 0 ? (
            <Button title="Explore boutiques" onPress={() => navigation.replace(Routes.Boutiques)} style={styles.emptyCta} />
          ) : null}
        </View>
      )}
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  empty: { paddingVertical: s(48), paddingHorizontal: s(24), gap: s(6) },
  emptyCta: { marginTop: s(12) },
}));
