import { useMemo, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PillButton } from '../../components/brand';
import { paths } from '../../constants/routes';
import { resultCount, searchAll } from '../../data/search';
import { BoutiqueResults, EmptyState, ProductGrid, SearchField, StyleResults, SuggestionChips } from '../../features/shop';
import { brand, colors, fonts } from '../../theme/tokens';

function Group({ id, title, count, children }: { id: string; title: string; count: number; children: ReactNode }) {
  return (
    <section aria-labelledby={id} style={{ marginTop: 44 }}>
      <h2 id={id} style={{ margin: '0 0 18px', display: 'flex', alignItems: 'baseline', gap: 10, fontFamily: fonts.heading, fontSize: 26, fontWeight: 700, color: brand.heading }}>
        {title}
        <span style={{ fontFamily: fonts.body, fontSize: 15, fontWeight: 500, color: colors.textMuted }}>({count})</span>
      </h2>
      {children}
    </section>
  );
}

/** Desktop search over tailors/boutiques, dresses and tailoring styles; the query lives in `?q=`. */
export function Search() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const query = q.trim();
  const setQuery = (next: string) => setParams(next ? { q: next } : {}, { replace: true });

  const results = useMemo(() => searchAll(query), [query]);
  const total = resultCount(results);

  return (
    <div className="wrap" style={{ padding: '36px 24px 80px' }}>
      <section
        aria-labelledby="search-title"
        className="fu"
        style={{ padding: '34px 40px 36px', borderRadius: 28, background: brand.heroPink, border: `1px solid ${brand.cardBorder}`, boxShadow: brand.cardShadow }}
      >
        <h1 id="search-title" style={{ margin: '0 0 6px', fontFamily: fonts.heading, fontWeight: 700, fontSize: 'clamp(28px, 2.6vw, 38px)', color: brand.heading }}>
          {query ? `Results for “${query}”` : 'Search'}
        </h1>
        <p style={{ margin: '0 0 22px', fontSize: 16, color: colors.textBody }}>
          {results ? `${total} result${total === 1 ? '' : 's'} across tailors, dresses and styles` : 'Find tailors & boutiques, ready-made dresses and tailoring styles.'}
        </p>
        <SearchField value={q} onChange={setQuery} />
      </section>

      {!results && (
        <div style={{ marginTop: 36 }}>
          <SuggestionChips label="Popular searches" onPick={setQuery} />
        </div>
      )}

      {results && total === 0 && (
        <div style={{ marginTop: 36 }}>
          <EmptyState icon="search" role="status" title={`No results for “${query}”`} text="Try a boutique name, a dress type or a tailoring style.">
            <PillButton to={paths.shopCategory('all')} icon={null} variant="outline">
              Browse all dresses
            </PillButton>
          </EmptyState>
          <div style={{ marginTop: 32 }}>
            <SuggestionChips label="Try these" onPick={setQuery} />
          </div>
        </div>
      )}

      {results && results.boutiques.length > 0 && (
        <Group id="search-boutiques" title="Tailors & Boutiques" count={results.boutiques.length}>
          <BoutiqueResults items={results.boutiques} />
        </Group>
      )}

      {results && results.products.length > 0 && (
        <Group id="search-dresses" title="Dresses" count={results.products.length}>
          <ProductGrid products={results.products} label="Dress results" />
        </Group>
      )}

      {results && results.styles.length > 0 && (
        <Group id="search-styles" title="Tailoring styles" count={results.styles.length}>
          <StyleResults items={results.styles} />
        </Group>
      )}
    </div>
  );
}
