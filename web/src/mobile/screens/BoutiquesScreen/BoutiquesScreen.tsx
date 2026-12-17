import { useMemo, useState } from 'react';
import { useMediaQuery } from '@mui/material';
import { useAddresses } from '../../../store';
import { toggleIn, useBoutiqueFilters } from '../../../features/boutiques/hooks/useBoutiqueFilters';
import { AppHeader, AppScreen } from '../../components';
import { PillButton } from '../../components/brand';
import { app } from '../../theme';
import { FilterSheet } from '../TailoringScreen/components/FilterSheet';
import { SearchFilterBar } from '../TailoringScreen/components/SearchFilterBar';
import { STYLE_NAMES } from '../TailoringScreen/tailorData';
import { BoutiqueStoreCard } from './components/BoutiqueStoreCard';
import { FilterChipsBar, type FilterChip } from './components/FilterChipsBar';

const fu = (i: number) => `fu d${Math.min(Math.max(i, 1), 9)}`;

/**
 * Boutiques tab — "Find Boutiques" near you: search + Filters sheet, quick filter pills and store cards
 * (2 columns on tablets). Search, sort, style and filters live in the URL (`?q=`, `?style=`, `?fastrack=1` …).
 */
export function BoutiquesScreen() {
  const tablet = useMediaQuery('(min-width: 600px)', { noSsr: true });
  const { filters, results, activeCount, update, clearAll } = useBoutiqueFilters();
  const [offersOnly, setOffersOnly] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const { addresses } = useAddresses();
  const area = (addresses.find(a => a.isDefault) ?? addresses[0])?.area ?? 'Jubilee Hills';

  const list = useMemo(() => (offersOnly ? results.filter(b => b.offer) : results), [offersOnly, results]);
  const toggleOffers = () => setOffersOnly(v => !v);
  const clear = () => {
    clearAll();
    setOffersOnly(false);
  };

  const chips: FilterChip[] = [
    ...filters.styles.map(id => ({
      id: `style-${id}`,
      label: STYLE_NAMES[id] ?? id,
      selected: true,
      removable: true,
      onToggle: () => update({ styles: filters.styles.filter(s => s !== id) }),
    })),
    {
      id: 'fastrack',
      label: 'Fastrack',
      selected: filters.delivery.includes('fastrack'),
      onToggle: () => update({ delivery: toggleIn(filters.delivery, 'fastrack') }),
    },
    {
      id: 'rating',
      label: 'Rating 4.5+',
      selected: filters.ratings.includes(4.5),
      onToggle: () => update({ ratings: toggleIn(filters.ratings, 4.5) }),
    },
    {
      id: 'visitToday',
      label: 'Home visit today',
      selected: filters.visits.includes('today'),
      onToggle: () => update({ visits: toggleIn(filters.visits, 'today') }),
    },
    { id: 'offers', label: 'Offers', selected: offersOnly, onToggle: toggleOffers },
  ];

  return (
    <AppScreen header={<AppHeader title="Find Boutiques" subtitle={`Near you · ${area}`} showBack={false} />} padding={`6px ${app.brand.gutter}px 20px`}>
      <SearchFilterBar
        className="fu"
        value={filters.query}
        onChange={query => update({ query })}
        placeholder="Search by location or boutique name..."
        label="Search boutiques"
        onOpenFilters={() => setSheetOpen(true)}
        activeCount={activeCount + (offersOnly ? 1 : 0)}
      />
      <div style={{ marginTop: 12 }}>
        <FilterChipsBar className={fu(1)} chips={chips} />
      </div>

      {list.length > 0 ? (
        <div
          role="list"
          aria-label="Boutiques"
          style={{ marginTop: 14, display: 'grid', gridTemplateColumns: `repeat(${tablet ? 2 : 1}, minmax(0, 1fr))`, gap: 12 }}
        >
          {list.map((b, i) => (
            <div role="listitem" key={b.id} className={fu(i + 2)}>
              <BoutiqueStoreCard boutique={b} />
            </div>
          ))}
        </div>
      ) : (
        <div className="fu" style={{ padding: '40px 16px', textAlign: 'center', fontFamily: app.fonts.sans }}>
          <h2 style={{ margin: 0, fontFamily: app.fonts.serif, fontSize: 19, color: app.brand.heading }}>No boutiques match</h2>
          <p style={{ margin: '6px 0 14px', fontSize: 14, color: app.brand.textMuted }}>Try removing a filter or searching for something else.</p>
          <PillButton variant="outline" size="sm" icon={null} onClick={clear}>
            Clear filters
          </PillButton>
        </div>
      )}

      <FilterSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        filters={filters}
        update={update}
        onClear={clear}
        resultCount={list.length}
        noun="boutique"
        showStyles
        extra={[{ id: 'offers', label: 'Offers', selected: offersOnly, onToggle: toggleOffers }]}
      />
    </AppScreen>
  );
}
