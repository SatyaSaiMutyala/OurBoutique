import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { FadeInUp } from '../../components/animations';
import { FilterSheet, OptionPill, SearchFilterBar } from '../../components/boutiques';
import { PillButton } from '../../components/brand';
import { AppText } from '../../components/common';
import { AppHeader, ResponsiveGrid, Screen } from '../../components/layout';
import { STYLE_NAMES } from '../../data/boutiqueFilters';
import { useBoutiqueFilters } from '../../hooks/useBoutiqueFilters';
import { Routes } from '../../navigation/routes';
import type { MainTabScreenProps } from '../../navigation/types';
import { useAccount } from '../../store';
import { brand, createStyles } from '../../theme';
import { BoutiqueStoreCard } from './BoutiqueStoreCard';

/** Boutiques tab — "Find Boutiques" near you: search + Filters sheet, quick filter pills and store cards. */
export default function BoutiquesScreen({ navigation, route }: MainTabScreenProps<'Boutiques'>) {
  const styles = useStyles();
  const { selectedAddress } = useAccount();
  const { filters, results, activeCount, update, clearAll } = useBoutiqueFilters(route.params?.style);
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <Screen header={<AppHeader title="Find Boutiques" subtitle={`Near you · ${selectedAddress.area}`} showBack={false} />} contentStyle={styles.content}>
      <FadeInUp>
        <SearchFilterBar
          value={filters.query}
          onChange={query => update({ query })}
          placeholder="Search by location or boutique name..."
          label="Search boutiques"
          onOpenFilters={() => setSheetOpen(true)}
          activeCount={activeCount + filters.styles.length}
        />
      </FadeInUp>
      <FadeInUp index={1} style={styles.chipsWrap}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {filters.styles.map(id => (
            <OptionPill key={id} size="sm" removable selected label={STYLE_NAMES[id] ?? id} onPress={() => update({ styles: filters.styles.filter(x => x !== id) })} />
          ))}
          <OptionPill size="sm" label="Fastrack" selected={filters.fastrack} onPress={() => update({ fastrack: !filters.fastrack })} />
          <OptionPill size="sm" label="Rating 4.5+" selected={filters.topRated} onPress={() => update({ topRated: !filters.topRated })} />
          <OptionPill size="sm" label="Home visit today" selected={filters.visitToday} onPress={() => update({ visitToday: !filters.visitToday })} />
          <OptionPill size="sm" label="Offers" selected={filters.offers} onPress={() => update({ offers: !filters.offers })} />
        </ScrollView>
      </FadeInUp>

      {results.length ? (
        <ResponsiveGrid columns={{ phone: 1, tablet: 2 }} gap={12} style={styles.grid}>
          {results.map((b, i) => (
            <FadeInUp key={b.id} index={Math.min(i + 2, 9)} style={styles.cell}>
              <BoutiqueStoreCard boutique={b} onOpen={() => navigation.navigate(Routes.BoutiqueDetail, { boutiqueId: b.id })} />
            </FadeInUp>
          ))}
        </ResponsiveGrid>
      ) : (
        <View style={styles.empty}>
          <AppText family="serif" weight="bold" size={19} color={brand.heading} align="center">
            No boutiques match
          </AppText>
          <AppText size={14} color={brand.textMuted} align="center" style={styles.emptyText}>
            Try removing a filter or searching for something else.
          </AppText>
          <PillButton title="Clear filters" variant="outline" size="sm" icon={null} onPress={clearAll} style={styles.center} />
        </View>
      )}

      <FilterSheet open={sheetOpen} onClose={() => setSheetOpen(false)} filters={filters} update={update} onClear={clearAll} resultCount={results.length} noun="boutique" showStyles />
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  content: { paddingTop: s(6), paddingHorizontal: s(brand.gutter), paddingBottom: s(20) },
  chipsWrap: { marginTop: s(12), marginHorizontal: -s(brand.gutter) },
  chips: { gap: s(8), paddingHorizontal: s(brand.gutter), paddingVertical: s(2) },
  grid: { marginTop: s(14) },
  cell: { flex: 1 },
  empty: { paddingVertical: s(40), paddingHorizontal: s(16) },
  emptyText: { marginTop: s(6), marginBottom: s(14) },
  center: { alignSelf: 'center' },
}));
