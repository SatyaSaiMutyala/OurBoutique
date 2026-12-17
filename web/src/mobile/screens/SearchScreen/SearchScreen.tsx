import { useId, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Icon } from '../../../components/common';
import { paths } from '../../../constants/routes';
import { POPULAR_SEARCHES, resultCount, searchAll } from '../../../data/search';
import { AppHeader, AppScreen } from '../../components';
import { BoutiqueLogo, CategoryTile, ProductCard, RatingLine } from '../../components/brand';
import { app } from '../../theme';
import { fadeInUp } from '../HomeScreen/components/anim';

function SuggestionChips({ onPick, label }: { onPick: (q: string) => void; label: string }) {
  return (
    <div>
      <h2 style={{ margin: '0 0 10px', fontFamily: app.fonts.serif, fontSize: 18, fontWeight: 700, color: app.brand.heading }}>{label}</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {POPULAR_SEARCHES.map(p => (
          <button
            key={p}
            type="button"
            onClick={() => onPick(p)}
            className="press"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              height: 34,
              padding: '0 14px',
              borderRadius: 999,
              border: `1px solid ${app.brand.cardBorder}`,
              background: app.brand.tagBg,
              color: app.brand.tagText,
              fontFamily: app.fonts.sans,
              fontSize: 13.5,
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            <Icon name="search" size={13} color={app.brand.tagText} strokeWidth={2} />
            {p}
          </button>
        ))}
      </div>
    </div>
  );
}

const groupTitle = { margin: '0 0 10px', fontFamily: app.fonts.serif, fontSize: 18, fontWeight: 700, color: app.brand.heading } as const;

/** Search across boutiques, dresses and tailoring styles; the query lives in `?q=`. */
export function SearchScreen() {
  const inputId = useId();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const query = q.trim();

  const setQuery = (next: string) => setParams(next ? { q: next } : {}, { replace: true });

  const results = useMemo(() => searchAll(query), [query]);
  const total = resultCount(results);

  return (
    <AppScreen header={<AppHeader title="Search" backTo={paths.home} />} padding={`4px ${app.brand.gutter}px 24px`} gap={22}>
      <form role="search" onSubmit={e => e.preventDefault()} style={{ margin: 0 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            height: 50,
            padding: '0 8px 0 16px',
            borderRadius: 999,
            border: `1.5px solid ${app.brand.cardBorder}`,
            background: app.brand.lavenderCard,
            boxShadow: app.brand.cardShadow,
          }}
        >
          <Icon name="search" size={20} color={app.brand.plum} strokeWidth={2} />
          <label
            htmlFor={inputId}
            style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' }}
          >
            Search boutiques, dresses and styles
          </label>
          <input
            id={inputId}
            type="search"
            // The user came here to type.
            autoFocus
            value={q}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search boutiques, dresses, styles…"
            enterKeyHint="search"
            style={{
              flex: 1,
              minWidth: 0,
              border: 'none',
              outline: 'none',
              background: 'transparent',
              fontFamily: app.fonts.sans,
              fontSize: 15.5,
              color: app.brand.text,
            }}
          />
          {q && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery('')}
              style={{ border: 'none', background: '#F0E4F3', borderRadius: 999, width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
              <Icon name="close" size={15} color={app.brand.text} strokeWidth={2.2} />
            </button>
          )}
        </div>
      </form>

      {!results && <SuggestionChips label="Popular searches" onPick={setQuery} />}

      {results && total === 0 && (
        <div role="status" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, textAlign: 'center', padding: '12px 0' }}>
          <span style={{ width: 64, height: 64, borderRadius: 32, background: app.brand.chipTile, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="search" size={28} color={app.brand.plum} strokeWidth={1.8} />
          </span>
          <h2 style={{ margin: 0, fontFamily: app.fonts.serif, fontSize: 19, fontWeight: 700, color: app.brand.heading }}>
            No results for “{query}”
          </h2>
          <p style={{ margin: '0 0 12px', fontFamily: app.fonts.sans, fontSize: 14, color: app.brand.textMuted }}>
            Try a boutique name, a dress type or a tailoring style.
          </p>
          <div style={{ alignSelf: 'stretch', textAlign: 'left' }}>
            <SuggestionChips label="Try these" onPick={setQuery} />
          </div>
        </div>
      )}

      {results && results.boutiques.length > 0 && (
        <section aria-labelledby="search-boutiques">
          <h2 id="search-boutiques" style={groupTitle}>
            Boutiques
          </h2>
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {results.boutiques.map((b, i) => (
              <li key={b.id} className={fadeInUp(i + 1)}>
                <Link
                  to={paths.boutique(b.id)}
                  className="press"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '10px 12px',
                    borderRadius: 14,
                    background: '#fff',
                    border: `1px solid ${app.brand.cardBorder}`,
                    boxShadow: app.brand.cardShadow,
                    textDecoration: 'none',
                    color: app.brand.text,
                  }}
                >
                  <BoutiqueLogo name={b.name} size={48} />
                  <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <span style={{ fontFamily: app.fonts.sans, fontSize: 15, fontWeight: 600 }}>{b.name}</span>
                    <RatingLine rating={b.rating} reviews={b.reviewsLabel} size={12.5} />
                    <span style={{ fontFamily: app.fonts.sans, fontSize: 12, color: app.brand.textMuted }}>{b.area}, Hyderabad</span>
                  </span>
                  <Icon name="chevronRight" size={20} color={app.brand.magenta} strokeWidth={2} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {results && results.products.length > 0 && (
        <section aria-labelledby="search-dresses">
          <h2 id="search-dresses" style={groupTitle}>
            Dresses
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
            {results.products.map((p, i) => (
              <ProductCard key={p.id} product={p} className={fadeInUp(Math.min(i + 1, 9))} />
            ))}
          </div>
        </section>
      )}

      {results && results.styles.length > 0 && (
        <section aria-labelledby="search-styles">
          <h2 id="search-styles" style={groupTitle}>
            Tailoring styles
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
            {results.styles.map((s, i) => (
              <CategoryTile key={s.id} name={s.name} image={s.image} to={paths.tailoringFor(s.id)} className={fadeInUp(i + 1)} />
            ))}
          </div>
        </section>
      )}
    </AppScreen>
  );
}
