import { useMemo, useState } from 'react';
import { useMediaQuery } from '@mui/material';
import { useSnackbar } from '../../../components/feedback';
import { MORE_STYLE_FILTERS, STYLE_FILTERS } from '../../../data/boutiqueFilters';
import { BOUTIQUES_NEARBY } from '../../../data/boutiques';
import { addresses } from '../../../data/user';
import { toggleIn, useBoutiqueFilters } from '../../../features/boutiques/hooks/useBoutiqueFilters';
import { AppButton, AppHeader, AppScreen, AppText, IconButton } from '../../components';
import { app } from '../../theme';
import { fadeInUp } from '../HomeScreen/components/anim';
import { BoutiqueListItem } from './components/BoutiqueListItem';
import { BoutiqueSearchBar } from './components/BoutiqueSearchBar';
import { FilterChipsBar, type FilterChip } from './components/FilterChipsBar';

const STYLE_LABEL = Object.fromEntries([...STYLE_FILTERS, ...MORE_STYLE_FILTERS].map(s => [s.id, s.label]));

/** "Boutiques near you": search in the header, filter chips, boutique rows (2 columns on tablets). */
export function BoutiquesScreen() {
  const { showInfo } = useSnackbar();
  const tablet = useMediaQuery('(min-width: 600px)', { noSsr: true });
  const columns = tablet ? 2 : 1;
  // Search, sort and filters live in the URL (shared with the website) — `?style=` from Home preselects a style.
  const { filters, results, update, clearAll } = useBoutiqueFilters();
  const [offersOnly, setOffersOnly] = useState(false);
  const area = (addresses.find(a => a.isDefault) ?? addresses[0]).area;

  const list = useMemo(() => (offersOnly ? results.filter(b => b.offer) : results), [offersOnly, results]);

  const chips: FilterChip[] = [
    ...filters.styles.map(id => ({
      id: `style-${id}`,
      label: STYLE_LABEL[id] ?? id,
      selected: true,
      removable: true,
      onToggle: () => update({ styles: filters.styles.filter(s => s !== id) }),
    })),
    {
      id: 'sort',
      label: 'Sort ▾',
      selected: filters.sort === 'nearest',
      onToggle: () => update({ sort: filters.sort === 'nearest' ? 'recommended' : 'nearest' }),
    },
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
    { id: 'offers', label: 'Offers', selected: offersOnly, onToggle: () => setOffersOnly(v => !v) },
  ];

  const header = (
    <>
      <AppHeader
        title="Boutiques near you"
        subtitle={`${BOUTIQUES_NEARBY} open now · ${area}`}
        right={<IconButton icon="mapPin" label="Map view" onClick={() => showInfo('Map view is coming soon')} />}
      >
        <BoutiqueSearchBar value={filters.query} onChange={query => update({ query })} />
      </AppHeader>
      <FilterChipsBar chips={chips} />
    </>
  );

  return (
    <AppScreen header={header} background={app.colors.surface} padding="0 0 16px">
      {list.length > 0 ? (
        <div role="list" aria-label="Boutiques" style={{ display: 'grid', gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
          {list.map((b, i) => (
            <div role="listitem" key={b.id} className={fadeInUp(i + 2)}>
              <BoutiqueListItem boutique={b} divider={i >= columns} />
            </div>
          ))}
        </div>
      ) : (
        <div className="fu" style={{ padding: '48px 24px', display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center' }}>
          <AppText as="h2" size={15} weight="bold" align="center">
            No boutiques match
          </AppText>
          <AppText size={13} color="textMuted" align="center">
            Try removing a filter or searching for something else.
          </AppText>
          <AppButton
            variant="soft"
            size="sm"
            fullWidth={false}
            style={{ marginTop: 12 }}
            onClick={() => {
              clearAll();
              setOffersOnly(false);
            }}
          >
            Clear filters
          </AppButton>
        </div>
      )}
    </AppScreen>
  );
}
