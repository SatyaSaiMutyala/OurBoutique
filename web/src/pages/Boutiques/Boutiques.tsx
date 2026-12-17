import { useState } from 'react';
import { Box } from '@mui/material';
import { Button, Card, Icon } from '../../components/common';
import { Breadcrumbs, GridContainer, GridItem } from '../../components/layout';
import { paths } from '../../constants/routes';
import { SORT_OPTIONS, STYLE_FILTERS } from '../../data/boutiqueFilters';
import { BOUTIQUES_NEARBY } from '../../data/boutiques';
import { BoutiqueFilterPanel } from '../../features/boutiques/components/BoutiqueFilterPanel';
import { BoutiqueFiltersDrawer } from '../../features/boutiques/components/BoutiqueFiltersDrawer';
import { BoutiqueListCard } from '../../features/boutiques/components/BoutiqueListCard';
import { BoutiquesBanner } from '../../features/boutiques/components/BoutiquesBanner';
import { toggleIn, useBoutiqueFilters } from '../../features/boutiques/hooks/useBoutiqueFilters';
import { v2Images } from '../../mobile/assetsV2';
import { brand, colors, fonts } from '../../theme/tokens';

/** Sort / filter pill: plum when on, magenta outline when off (redesign pills). */
const pill = (active: boolean) =>
  ({
    flexShrink: 0,
    height: 44,
    padding: '0 18px',
    borderRadius: 999,
    border: `1.5px solid ${active ? brand.plum : brand.cardBorder}`,
    background: active ? brand.plum : colors.white,
    color: active ? colors.white : brand.plum,
    fontSize: 14.5,
    fontWeight: 600,
    cursor: 'pointer',
    fontFamily: 'inherit',
    whiteSpace: 'nowrap',
  }) as const;

/** Style chip tiles (design 02 row: glyph on a tinted tile). */
const STYLE_CHIPS: { id: string; label: string; image: string }[] = [
  { id: STYLE_FILTERS[0].id, label: 'Blouses', image: v2Images.chips.blouses },
  { id: STYLE_FILTERS[1].id, label: 'Kurtis', image: v2Images.chips.kurtis },
  { id: STYLE_FILTERS[2].id, label: 'Lehengas', image: v2Images.chips.lehengas },
  { id: STYLE_FILTERS[3].id, label: 'Gowns', image: v2Images.chips.womens },
  { id: 'saree-blouse', label: 'Sarees', image: v2Images.chips.sarees },
];

/**
 * Boutiques (redesign, desktop): pink "Book a Tailor"-style hero · filters sidebar (drawer below md) ·
 * search + sort pills · style chip tiles · wide boutique rows with "Book Now" / "Explore Store" pills.
 */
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

      <Box component="section" className="wrap" sx={{ pt: 3.5, pb: { xs: 7, md: 10 } }}>
        <GridContainer spacing={{ xs: 2, md: 3.25 }}>
          <GridItem size={{ md: 3 }} sx={{ display: { xs: 'none', md: 'block' } }}>
            <Box
              component="aside"
              aria-label="Filters"
              className="fu"
              sx={{
                position: 'sticky',
                top: 96,
                background: brand.lavenderCard,
                border: `1px solid ${brand.cardBorder}`,
                boxShadow: brand.cardShadow,
                borderRadius: '18px',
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
                  padding: '0 18px',
                  background: colors.white,
                  border: `1.5px solid ${brand.cardBorder}`,
                  borderRadius: 999,
                }}
              >
                <Icon name="search" size={19} color={brand.plum} />
                <input
                  type="search"
                  value={filters.query}
                  onChange={e => update({ query: e.target.value })}
                  placeholder="Search by location or tailor name…"
                  aria-label="Search boutiques"
                  style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', fontSize: 15, background: 'transparent', color: colors.text }}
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
                  <Icon name="filter" size={16} color={activeCount > 0 ? colors.white : brand.plum} />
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

            <Box role="group" aria-label="Filter by style" sx={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 1.5 }} className="fu d1">
              {STYLE_CHIPS.map(c => {
                const on = filters.styles.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => update({ styles: toggleIn(filters.styles, c.id) })}
                    className="press"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 10,
                      height: 64,
                      padding: '0 12px',
                      borderRadius: 16,
                      border: `1.5px solid ${on ? brand.plum : brand.cardBorder}`,
                      background: on ? brand.navPill : brand.chipTile,
                      color: brand.heading,
                      fontFamily: 'inherit',
                      fontSize: 15,
                      fontWeight: on ? 700 : 500,
                      cursor: 'pointer',
                    }}
                  >
                    <img src={c.image} alt="" style={{ width: 36, height: 36, objectFit: 'contain', mixBlendMode: 'multiply' }} />
                    {c.label}
                  </button>
                );
              })}
            </Box>

            {n > 0 ? (
              <Box component="ul" aria-label="Boutiques" sx={{ listStyle: 'none', m: 0, p: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
                {results.map((b, i) => (
                  <li key={b.id}>
                    <BoutiqueListCard boutique={b} delay={Math.min(i + 1, 9)} style={filters.styles.length === 1 ? filters.styles[0] : null} />
                  </li>
                ))}
              </Box>
            ) : (
              <Card tint className="fu" sx={{ p: { xs: '32px 20px', md: '48px 32px' }, textAlign: 'center' }}>
                <Box
                  sx={{
                    width: 64,
                    height: 64,
                    mx: 'auto',
                    borderRadius: '50%',
                    background: brand.pinkCard,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon name="search" size={28} color={brand.plum} />
                </Box>
                <Box component="h2" sx={{ m: '16px 0 6px', fontFamily: fonts.heading, fontSize: 22, fontWeight: 700, color: brand.heading }}>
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
