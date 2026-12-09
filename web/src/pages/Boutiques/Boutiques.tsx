import { useState } from 'react';
import { Box } from '@mui/material';
import { Button, Card, Icon } from '../../components/common';
import { Breadcrumbs, GridContainer, GridItem } from '../../components/layout';
import { paths } from '../../constants/routes';
import { SORT_OPTIONS } from '../../data/boutiqueFilters';
import { BOUTIQUES_NEARBY } from '../../data/boutiques';
import { BoutiqueCard } from '../../features/boutiques/components/BoutiqueCard';
import { BoutiqueFilterPanel } from '../../features/boutiques/components/BoutiqueFilterPanel';
import { BoutiqueFiltersDrawer } from '../../features/boutiques/components/BoutiqueFiltersDrawer';
import { BoutiquesBanner } from '../../features/boutiques/components/BoutiquesBanner';
import { useBoutiqueFilters } from '../../features/boutiques/hooks/useBoutiqueFilters';
import { colors } from '../../theme/tokens';

const pill = (active: boolean) =>
  ({
    flexShrink: 0,
    height: 44,
    padding: '0 16px',
    borderRadius: 22,
    border: `1.5px solid ${active ? colors.primary : colors.borderStrong}`,
    background: active ? colors.primary : colors.white,
    color: active ? colors.white : colors.text,
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
    fontFamily: 'inherit',
    whiteSpace: 'nowrap',
  }) as const;

/** Design "02 · Boutiques": banner · filters sidebar (drawer on phones) · search + sort · boutique cards. */
export function Boutiques() {
  const { filters, results, activeCount, isFiltered, update, clearAll } = useBoutiqueFilters();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const n = results.length;
  const title = isFiltered
    ? `${n} ${n === 1 ? 'boutique matches' : 'boutiques match'} your filters`
    : `${BOUTIQUES_NEARBY} boutiques near you`;

  return (
    <>
      <Breadcrumbs items={[{ label: 'Home', to: paths.home }, { label: 'Boutiques near Jubilee Hills' }]} />

      <section className="wrap" style={{ paddingTop: 18 }}>
        <BoutiquesBanner title={title} />
      </section>

      <Box component="section" className="wrap" sx={{ pt: 3, pb: { xs: 7, md: 10 } }}>
        <GridContainer spacing={{ xs: 2, md: 3.25 }}>
          <GridItem size={{ md: 3 }} sx={{ display: { xs: 'none', md: 'block' } }}>
            <Box
              component="aside"
              aria-label="Filters"
              className="fu"
              sx={{
                background: colors.white,
                border: `1px solid ${colors.border}`,
                borderRadius: '20px',
                p: '6px 20px 14px 20px',
              }}
            >
              <BoutiqueFilterPanel filters={filters} update={update} onClear={clearAll} />
            </Box>
          </GridItem>

          <GridItem size={{ xs: 12, md: 9 }} sx={{ display: 'flex', flexDirection: 'column', gap: '18px', minWidth: 0 }}>
            <div className="fade" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
              <label
                style={{
                  flex: '1 1 260px',
                  minWidth: 0,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  height: 48,
                  padding: '0 16px',
                  background: colors.white,
                  border: `1px solid ${colors.border}`,
                  borderRadius: 14,
                }}
              >
                <Icon name="search" size={18} color={colors.primary} />
                <input
                  type="search"
                  value={filters.query}
                  onChange={e => update({ query: e.target.value })}
                  placeholder="Search boutiques or styles"
                  aria-label="Search boutiques"
                  style={{ flex: 1, minWidth: 0, border: 'none', fontSize: 15, background: 'transparent', color: colors.text }}
                />
              </label>
              <Box
                role="group"
                aria-label="Sort boutiques"
                className="no-scrollbar"
                sx={{ display: 'flex', gap: '10px', overflowX: 'auto', flex: { xs: '1 1 100%', md: '0 0 auto' }, py: '2px' }}
              >
                <Box
                  component="button"
                  type="button"
                  aria-haspopup="dialog"
                  onClick={() => setDrawerOpen(true)}
                  className="press"
                  sx={{ ...pill(activeCount > 0), display: { xs: 'inline-flex', md: 'none' }, alignItems: 'center', gap: '8px' }}
                >
                  <Icon name="filter" size={16} color={activeCount > 0 ? colors.white : colors.primary} />
                  {activeCount > 0 ? `Filters (${activeCount})` : 'Filters'}
                </Box>
                {SORT_OPTIONS.map(o => (
                  <button
                    key={o.id}
                    type="button"
                    aria-pressed={filters.sort === o.id}
                    onClick={() => update({ sort: o.id })}
                    className="press"
                    style={pill(filters.sort === o.id)}
                  >
                    {o.label}
                  </button>
                ))}
              </Box>
            </div>

            {n > 0 ? (
              <GridContainer spacing={2.5}>
                {results.map((b, i) => (
                  <GridItem key={b.id} size={{ xs: 12, sm: 6, lg: 4 }}>
                    <BoutiqueCard boutique={b} delay={Math.min(i + 1, 9)} showOffer />
                  </GridItem>
                ))}
              </GridContainer>
            ) : (
              <Card className="fu" sx={{ p: { xs: '32px 20px', md: '48px 32px' }, textAlign: 'center' }}>
                <Box
                  sx={{
                    width: 64,
                    height: 64,
                    mx: 'auto',
                    borderRadius: '50%',
                    background: colors.tintPink,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon name="search" size={28} color={colors.primary} />
                </Box>
                <Box component="h2" sx={{ m: '16px 0 6px', fontSize: 20, fontWeight: 700 }}>
                  No boutiques match your filters
                </Box>
                <Box component="p" sx={{ m: '0 0 20px', fontSize: 15, color: colors.textMuted }}>
                  Try removing a filter, or search for a different style or area.
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                  <Button size="md" onClick={clearAll}>
                    Clear filters
                  </Button>
                </Box>
              </Card>
            )}
          </GridItem>
        </GridContainer>
      </Box>

      <BoutiqueFiltersDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        filters={filters}
        update={update}
        onClear={clearAll}
        resultCount={n}
      />
    </>
  );
}
