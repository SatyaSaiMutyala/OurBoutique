import { useState } from 'react';
import { View } from 'react-native';
import { FadeInUp } from '../../components/animations';
import { FilterSheet, SearchFilterBar, TailorRow } from '../../components/boutiques';
import { BottomSheet, BrandStepper, PillButton, TAILOR_STEPS } from '../../components/brand';
import { AppText, PressableScale } from '../../components/common';
import { AppHeader, Screen } from '../../components/layout';
import { serviceForStyle } from '../../data/boutiqueFilters';
import { useBoutiqueFilters } from '../../hooks/useBoutiqueFilters';
import { useGoToTab } from '../../navigation/goToTab';
import { Routes } from '../../navigation/routes';
import type { MainTabScreenProps } from '../../navigation/types';
import { brand, createStyles } from '../../theme';
import type { Boutique } from '../../types/models';
import { StyleChipRow } from './components/StyleChipRow';
import { TailorHero } from './components/TailorHero';
import { MORE_STYLES } from './tailorData';

/**
 * "Book Tailor", step 1 (Select Tailor) of the tailoring flow:
 * hero · stepper · search + Filters · category tiles · tailor rows with "Book Now".
 */
export default function TailoringScreen({ navigation, route }: MainTabScreenProps<'Tailoring'>) {
  const styles = useStyles();
  const goToTab = useGoToTab();
  const { filters, results, activeCount, update, clearAll } = useBoutiqueFilters(route.params?.style);
  const [sheet, setSheet] = useState<'filters' | 'more' | null>(null);
  const style = filters.styles[0] ?? null;
  const selectStyle = (id: string | null) => update({ styles: id ? [id] : [] });
  const close = () => setSheet(null);

  const open = (b: Boutique, services: boolean) =>
    navigation.navigate(Routes.BoutiqueDetail, { boutiqueId: b.id, ...(services ? { tab: 'Services' as const, serviceId: serviceForStyle(style) } : null) });

  return (
    <Screen header={<AppHeader title="Book Tailor" onBack={() => goToTab(Routes.Home)} />} contentStyle={styles.content}>
      <FadeInUp>
        <TailorHero onCta={() => results[0] && open(results[0], true)} />
      </FadeInUp>
      <FadeInUp index={1} style={styles.stepper}>
        <BrandStepper steps={TAILOR_STEPS} active={0} />
      </FadeInUp>
      <FadeInUp index={2}>
        <SearchFilterBar
          value={filters.query}
          onChange={query => update({ query })}
          placeholder="Search by location or tailor name..."
          label="Search tailors"
          onOpenFilters={() => setSheet('filters')}
          activeCount={activeCount}
        />
      </FadeInUp>
      <FadeInUp index={3} style={styles.chips}>
        <StyleChipRow selected={style} onSelect={selectStyle} onMore={() => setSheet('more')} />
      </FadeInUp>

      <View style={styles.list}>
        {results.length ? (
          results.map((b, i) => (
            <FadeInUp key={b.id} index={Math.min(i + 4, 9)}>
              <TailorRow boutique={b} divider={i > 0} onOpen={() => open(b, false)} onBook={() => open(b, true)} />
            </FadeInUp>
          ))
        ) : (
          <View style={styles.empty}>
            <AppText family="serif" weight="bold" size={19} color={brand.heading} align="center">
              No tailors match
            </AppText>
            <AppText size={14} color={brand.textMuted} align="center" style={styles.emptyText}>
              Try another area, name or filter.
            </AppText>
            <PillButton title="Clear filters" variant="outline" size="sm" icon={null} onPress={clearAll} style={styles.center} />
          </View>
        )}
      </View>

      <FilterSheet open={sheet === 'filters'} onClose={close} filters={filters} update={update} onClear={clearAll} resultCount={results.length} noun="tailor" />

      <BottomSheet open={sheet === 'more'} title="More styles" onClose={close}>
        <View style={styles.more}>
          {MORE_STYLES.map(x => {
            const on = style === x.id;
            return (
              <PressableScale
                key={x.id}
                accessibilityLabel={x.label}
                accessibilityState={{ selected: on }}
                onPress={() => {
                  selectStyle(on ? null : x.id);
                  close();
                }}
                style={[styles.moreRow, on && styles.moreRowOn]}
              >
                <AppText size={15} weight="semibold" color={on ? brand.plum : brand.text}>
                  {x.label}
                </AppText>
                {on ? <AppText color={brand.plum}>✓</AppText> : null}
              </PressableScale>
            );
          })}
        </View>
      </BottomSheet>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  content: { paddingTop: s(4), paddingHorizontal: s(brand.gutter), paddingBottom: s(20) },
  stepper: { marginTop: s(14), marginHorizontal: s(6), marginBottom: s(10) },
  chips: { marginTop: s(12) },
  list: { marginTop: s(12), borderTopWidth: 1, borderTopColor: brand.divider },
  empty: { paddingVertical: s(36), paddingHorizontal: s(16) },
  emptyText: { marginTop: s(6), marginBottom: s(14) },
  center: { alignSelf: 'center' },
  more: { gap: s(8) },
  moreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: s(48),
    paddingHorizontal: s(16),
    borderRadius: s(14),
    borderWidth: 1.3,
    borderColor: brand.cardBorder,
    backgroundColor: brand.lavenderCard,
  },
  moreRowOn: { borderColor: brand.plum, backgroundColor: brand.pinkCard },
}));
