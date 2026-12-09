import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { AppText, IconButton } from '../../components/common';
import { FadeInUp, FadeIn } from '../../components/animations';
import { GradientHeader, ResponsiveGrid, Screen } from '../../components/layout';
import { useSnackbar } from '../../components/feedback';
import { BoutiqueListItem, FilterChipsBar } from '../../components/booking';
import { boutiques, homeAddress } from '../../data';
import {
  boutiqueFilters,
  boutiquesOpenNow,
  defaultBoutiqueFilters,
  type BoutiqueFilterId,
} from '../../data/booking';
import { useResponsive } from '../../hooks/useResponsive';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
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

export default function BoutiquesScreen({ navigation }: RootStackScreenProps<'Boutiques'>) {
  const styles = useStyles();
  const { select } = useResponsive();
  const { showSnackbar } = useSnackbar();
  const [active, setActive] = useState<BoutiqueFilterId[]>(defaultBoutiqueFilters);
  const [query, setQuery] = useState('');

  const list = useMemo(() => applyFilters(boutiques, active, query), [active, query]);
  const columns = select(LIST_COLUMNS);

  const toggleFilter = (id: BoutiqueFilterId) =>
    setActive(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));

  const header = (
    <>
      <GradientHeader
        title="Boutiques near you"
        subtitle={`${boutiquesOpenNow} open now · ${homeAddress.area}`}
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
                onPress={() => navigation.navigate(Routes.BoutiqueDetail, { boutiqueId: boutique.id })}
              />
            </FadeInUp>
          ))}
        </ResponsiveGrid>
      ) : (
        <View style={styles.empty}>
          <AppText size={15} weight="bold" align="center">
            No boutiques match
          </AppText>
          <AppText size={13} color="textMuted" align="center">
            Try removing a filter or searching for something else.
          </AppText>
        </View>
      )}
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  empty: { paddingVertical: s(48), paddingHorizontal: s(24), gap: s(6) },
}));
