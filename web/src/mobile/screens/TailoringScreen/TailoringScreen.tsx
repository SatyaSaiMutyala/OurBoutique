import { useRef, useState } from 'react';
import { paths } from '../../../constants/routes';
import { useBoutiqueFilters } from '../../../features/boutiques/hooks/useBoutiqueFilters';
import { useBooking } from '../../../store';
import { AppHeader, AppScreen } from '../../components';
import { BrandStepper, PillButton, TAILOR_STEPS } from '../../components/brand';
import { app } from '../../theme';
import { BottomSheet } from './components/BottomSheet';
import { FilterSheet } from './components/FilterSheet';
import { SearchFilterBar } from './components/SearchFilterBar';
import { StyleChipRow } from './components/StyleChipRow';
import { TailorHero } from './components/TailorHero';
import { TailorRow } from './components/TailorRow';
import { MORE_STYLES } from './tailorData';

const fu = (i: number) => `fu d${Math.min(Math.max(i, 1), 9)}`;

/**
 * `/tailoring` — "Book Tailor", step 1 (Select Tailor) of the tailoring flow (design 02):
 * hero · stepper · search + Filters · category tiles · tailor rows with "Book Now".
 * Search, style (`?style=`) and filters live in the URL (shared with `/boutiques`).
 */
export function TailoringScreen() {
  const { filters, results, activeCount, update, clearAll } = useBoutiqueFilters();
  const { selectBoutique } = useBooking();
  const [sheet, setSheet] = useState<'filters' | 'more' | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const style = filters.styles[0] ?? null;
  const selectStyle = (id: string | null) => update({ styles: id ? [id] : [] });
  const close = () => setSheet(null);

  return (
    <AppScreen header={<AppHeader title="Book Tailor" backTo={paths.home} />} padding={`4px ${app.brand.gutter}px 20px`}>
      <TailorHero className="fu" onCta={() => listRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })} />

      <div className={fu(1)} style={{ margin: '14px 6px 10px' }}>
        <BrandStepper steps={TAILOR_STEPS} active={0} />
      </div>

      <SearchFilterBar
        className={fu(2)}
        value={filters.query}
        onChange={query => update({ query })}
        placeholder="Search by location or tailor name..."
        label="Search tailors"
        onOpenFilters={() => setSheet('filters')}
        activeCount={activeCount - filters.styles.length}
      />

      <div style={{ marginTop: 12 }}>
        <StyleChipRow className={fu(3)} selected={style} onSelect={selectStyle} onMore={() => setSheet('more')} />
      </div>

      <div ref={listRef} style={{ marginTop: 12, borderTop: `1px solid ${app.brand.divider}`, scrollMarginTop: 140 }}>
        {results.length > 0 ? (
          <div role="list" aria-label="Tailors">
            {results.map((b, i) => (
              <div role="listitem" key={b.id} className={fu(i + 4)}>
                <TailorRow boutique={b} divider={i > 0} style={style} onSelect={() => selectBoutique(b.id)} />
              </div>
            ))}
          </div>
        ) : (
          <div className="fu" style={{ padding: '36px 16px', textAlign: 'center', fontFamily: app.fonts.sans }}>
            <h2 style={{ margin: 0, fontFamily: app.fonts.serif, fontSize: 19, color: app.brand.heading }}>No tailors match</h2>
            <p style={{ margin: '6px 0 14px', fontSize: 14, color: app.brand.textMuted }}>
              Try another area, name or filter.
            </p>
            <PillButton variant="outline" size="sm" icon={null} onClick={clearAll}>
              Clear filters
            </PillButton>
          </div>
        )}
      </div>

      <FilterSheet
        open={sheet === 'filters'}
        onClose={close}
        filters={filters}
        update={update}
        onClear={clearAll}
        resultCount={results.length}
        noun="tailor"
      />

      <BottomSheet open={sheet === 'more'} title="More styles" onClose={close}>
        <div role="group" aria-label="More styles" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {MORE_STYLES.map(s => {
            const on = style === s.id;
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  selectStyle(on ? null : s.id);
                  close();
                }}
                className="press"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  height: 48,
                  padding: '0 16px',
                  borderRadius: 14,
                  border: `1.3px solid ${on ? app.brand.plum : app.brand.cardBorder}`,
                  background: on ? app.brand.pinkCard : app.brand.lavenderCard,
                  color: on ? app.brand.plum : app.brand.text,
                  fontFamily: app.fonts.sans,
                  fontSize: 15,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {s.label}
                {on ? <span aria-hidden>✓</span> : null}
              </button>
            );
          })}
        </div>
      </BottomSheet>
    </AppScreen>
  );
}
