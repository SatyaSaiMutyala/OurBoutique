import { useRef } from 'react';
import { PillButton, SectionTitle } from '../../components/brand';
import { GridContainer, GridItem } from '../../components/layout';
import { useBoutiqueFilters } from '../../features/boutiques/hooks/useBoutiqueFilters';
import { StyleTiles } from '../../features/tailoring/components/StyleTiles';
import { TailorCard } from '../../features/tailoring/components/TailorCard';
import { TailorFilters } from '../../features/tailoring/components/TailorFilters';
import { TailorSearch } from '../../features/tailoring/components/TailorSearch';
import { TailoringHero } from '../../features/tailoring/components/TailoringHero';
import { STYLE_NAMES } from '../../mobile/screens/TailoringScreen/tailorData';
import { useBooking } from '../../store';
import { brand, colors, fonts } from '../../theme/tokens';

/**
 * `/tailoring` on the website — "Book a Tailor", step 1 (Select Tailor), design 02 at desktop scale:
 * hero + steps · filter sidebar · search · category tiles (`?style=`) · tailor cards with "Book Now".
 * Search, style and filters live in the URL (same state as the phone screen and `/boutiques`).
 */
export function Tailoring() {
  const { filters, results, activeCount, update, clearAll } = useBoutiqueFilters();
  const { selectBoutique } = useBooking();
  const listRef = useRef<HTMLDivElement>(null);

  const style = filters.styles[0] ?? null;
  const count = `${results.length} tailor${results.length === 1 ? '' : 's'}`;

  return (
    <div className="wrap" style={{ padding: '28px 24px 72px' }}>
      <TailoringHero onCta={() => listRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })} />

      <GridContainer columnSpacing={3.5} rowSpacing={3} sx={{ mt: 4 }}>
        <GridItem size={{ xs: 12, md: 4, lg: 3 }}>
          <TailorFilters filters={filters} update={update} onClear={clearAll} activeCount={activeCount - filters.styles.length} />
        </GridItem>

        <GridItem size={{ xs: 12, md: 8, lg: 9 }}>
          <div className="fu d1">
            <TailorSearch value={filters.query} onChange={query => update({ query })} />
          </div>
          <div className="fu d2" style={{ marginTop: 18 }}>
            <StyleTiles selected={style} onSelect={id => update({ styles: id ? [id] : [] })} />
          </div>

          <div ref={listRef} style={{ marginTop: 32, scrollMarginTop: 120 }}>
            <SectionTitle
              id="tailors-title"
              subtitle={
                <span aria-live="polite">
                  {count}
                  {style ? ` for ${STYLE_NAMES[style] ?? style}` : ''} near you
                </span>
              }
            >
              Select a Tailor
            </SectionTitle>

            {results.length > 0 ? (
              <GridContainer component="ul" aria-label="Tailors" spacing={2.5} sx={{ listStyle: 'none', m: 0, p: 0 }}>
                {results.map((b, i) => (
                  <GridItem key={b.id} component="li" size={{ xs: 12, sm: 6, lg: 4 }} className={`fu d${Math.min(i + 1, 9)}`}>
                    <TailorCard boutique={b} style={style} onSelect={() => selectBoutique(b.id)} />
                  </GridItem>
                ))}
              </GridContainer>
            ) : (
              <div
                className="fu"
                style={{ padding: '48px 24px', textAlign: 'center', borderRadius: 20, background: brand.lavenderCard, border: `1px solid ${brand.cardBorder}` }}
              >
                <h3 style={{ margin: 0, fontFamily: fonts.heading, fontSize: 24, color: brand.heading }}>No tailors match</h3>
                <p style={{ margin: '8px 0 18px', fontSize: 15.5, color: colors.textMuted }}>Try another area, name or filter.</p>
                <PillButton variant="outline" icon={null} onClick={clearAll}>
                  Clear filters
                </PillButton>
              </div>
            )}
          </div>
        </GridItem>
      </GridContainer>
    </div>
  );
}
