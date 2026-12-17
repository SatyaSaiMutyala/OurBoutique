import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../../../components/common';
import { paths } from '../../../constants/routes';
import { productsIn, SHOP_CATEGORIES } from '../../../data/shop';
import { brand, colors, fonts } from '../../../theme/tokens';
import { activeFilterCount, FILTER_SIZES, PRICE_BUCKETS, SHOP_BOUTIQUES, toggle, type ShopFilters } from '../shopFilters';
import { ALL_CATEGORY } from './CategoryPills';

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset style={{ margin: 0, padding: '18px 0 0', border: 'none', borderTop: `1px solid ${brand.cardBorder}`, minWidth: 0 }}>
      <legend style={{ padding: 0, float: 'left', width: '100%', marginBottom: 12, fontFamily: fonts.heading, fontSize: 17, fontWeight: 700, color: brand.heading }}>
        {title}
      </legend>
      <div style={{ clear: 'both', display: 'flex', flexDirection: 'column', gap: 10, paddingBottom: 18 }}>{children}</div>
    </fieldset>
  );
}

function Check({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: () => void; hint?: string }) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14.5, color: colors.text, cursor: 'pointer' }}>
      <input type="checkbox" checked={checked} onChange={onChange} style={{ width: 17, height: 17, margin: 0, accentColor: brand.plum, cursor: 'pointer' }} />
      <span style={{ flex: 1, minWidth: 0 }}>{label}</span>
      {hint && <span style={{ fontSize: 12.5, color: colors.textMuted }}>{hint}</span>}
    </label>
  );
}

export type FilterSidebarProps = {
  category: string;
  filters: ShopFilters;
  onChange: (next: ShopFilters) => void;
  onClear: () => void;
};

/** Left filter column of the product grid: category · price · boutique · size · rating. */
export function FilterSidebar({ category, filters, onChange, onClear }: FilterSidebarProps) {
  const count = activeFilterCount(filters);
  const cats = [{ id: ALL_CATEGORY, name: 'All Dresses', n: productsIn().length }, ...SHOP_CATEGORIES.map(c => ({ id: c.id as string, name: c.name, n: productsIn(c.id).length }))];
  return (
    <aside
      aria-label="Filters"
      style={{
        position: 'sticky',
        top: 96,
        padding: '18px 20px 4px',
        borderRadius: 20,
        background: '#fff',
        border: `1px solid ${brand.cardBorder}`,
        boxShadow: brand.cardShadow,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingBottom: 14 }}>
        <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8, fontSize: 17, fontWeight: 700, color: brand.heading }}>
          <Icon name="filter" size={18} color={brand.plum} strokeWidth={2} />
          Filters
          {count > 0 && (
            <span style={{ minWidth: 20, height: 20, padding: '0 6px', boxSizing: 'border-box', borderRadius: 10, background: brand.badge, color: '#fff', fontSize: 12, lineHeight: '20px', textAlign: 'center' }}>
              {count}
            </span>
          )}
        </h2>
        {count > 0 && (
          <button
            type="button"
            onClick={onClear}
            style={{ border: 'none', background: 'none', padding: 0, color: brand.magenta, fontSize: 14, fontWeight: 700, cursor: 'pointer' }}
          >
            Clear all
          </button>
        )}
      </div>

      <nav aria-label="Categories" style={{ borderTop: `1px solid ${brand.cardBorder}`, padding: '18px 0' }}>
        <h3 style={{ margin: '0 0 10px', fontFamily: fonts.heading, fontSize: 17, fontWeight: 700, color: brand.heading }}>Category</h3>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {cats.map(c => {
            const on = c.id === category;
            return (
              <li key={c.id}>
                <Link
                  to={paths.shopCategory(c.id)}
                  aria-current={on ? 'page' : undefined}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    borderRadius: 10,
                    background: on ? brand.navPill : 'transparent',
                    color: on ? brand.plum : colors.text,
                    fontSize: 14.5,
                    fontWeight: on ? 700 : 500,
                  }}
                >
                  {c.name}
                  <span style={{ fontSize: 12.5, color: colors.textMuted, fontWeight: 500 }}>{c.n}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <Group title="Price">
        {PRICE_BUCKETS.map(b => (
          <Check key={b.id} label={b.label} checked={filters.prices.includes(b.id)} onChange={() => onChange({ ...filters, prices: toggle(filters.prices, b.id) })} />
        ))}
      </Group>

      <Group title="Boutique">
        {SHOP_BOUTIQUES.map(b => (
          <Check key={b.id} label={b.name} checked={filters.boutiques.includes(b.id)} onChange={() => onChange({ ...filters, boutiques: toggle(filters.boutiques, b.id) })} />
        ))}
      </Group>

      <Group title="Size">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {FILTER_SIZES.map(s => {
            const on = filters.sizes.includes(s);
            return (
              <button
                key={s}
                type="button"
                aria-pressed={on}
                aria-label={`Filter size ${s}`}
                onClick={() => onChange({ ...filters, sizes: toggle(filters.sizes, s) })}
                className="press"
                style={{
                  minWidth: 46,
                  height: 36,
                  padding: '0 10px',
                  borderRadius: 999,
                  border: `1.5px solid ${on ? brand.plum : brand.cardBorder}`,
                  background: on ? brand.plum : '#fff',
                  color: on ? '#fff' : colors.text,
                  fontSize: 13.5,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {s}
              </button>
            );
          })}
        </div>
      </Group>

      <Group title="Rating">
        <Check label="4.5★ & above" checked={filters.topRated} onChange={() => onChange({ ...filters, topRated: !filters.topRated })} />
      </Group>
    </aside>
  );
}
