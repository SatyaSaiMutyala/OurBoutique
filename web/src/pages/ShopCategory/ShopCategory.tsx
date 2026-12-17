import { useId, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { PillButton, SectionTitle } from '../../components/brand';
import { Breadcrumbs } from '../../components/layout/Breadcrumbs';
import { GridContainer, GridItem } from '../../components/layout/GridContainer';
import { paths } from '../../constants/routes';
import { findShopCategory, productsIn } from '../../data/shop';
import {
  ALL_CATEGORY,
  applyFilters,
  CategoryPills,
  EMPTY_FILTERS,
  EmptyState,
  FilterSidebar,
  ProductGrid,
  SORT_OPTIONS,
  sortProducts,
  type ShopFilters,
  type SortId,
} from '../../features/shop';
import { brand, colors } from '../../theme/tokens';

function SortSelect({ value, onChange }: { value: SortId; onChange: (v: SortId) => void }) {
  const id = useId();
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <label htmlFor={id} style={{ fontSize: 14.5, color: colors.textMuted, whiteSpace: 'nowrap' }}>
        Sort by
      </label>
      <select
        id={id}
        value={value}
        onChange={e => onChange(e.target.value as SortId)}
        style={{
          height: 42,
          padding: '0 14px',
          borderRadius: 999,
          border: `1.5px solid ${brand.cardBorder}`,
          background: brand.lavenderCard,
          color: brand.heading,
          fontFamily: 'inherit',
          fontSize: 14.5,
          fontWeight: 600,
          cursor: 'pointer',
        }}
      >
        {SORT_OPTIONS.map(o => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

/** Desktop product grid (web/design/mobile-v2/04-shop-category.png): pills · filter sidebar · sort · tiles. `all` = every dress. */
export function ShopCategory() {
  const { categoryId = ALL_CATEGORY } = useParams();
  const isAll = categoryId === ALL_CATEGORY;
  const category = isAll ? undefined : findShopCategory(categoryId);
  const [filters, setFilters] = useState<ShopFilters>(EMPTY_FILTERS);
  const [sort, setSort] = useState<SortId>('popular');

  const base = useMemo(() => productsIn(category?.id), [category]);
  const products = useMemo(() => sortProducts(applyFilters(base, filters), sort), [base, filters, sort]);

  if (!isAll && !category) {
    return (
      <div className="wrap" style={{ padding: '48px 24px 80px' }}>
        <EmptyState
          as="h1"
          title="Category not found"
          text="We couldn’t find that category — it may have moved. Browse all our dresses instead."
        >
          <PillButton to={paths.shopCategory(ALL_CATEGORY)} size="lg">
            Browse all dresses
          </PillButton>
          <PillButton to={paths.shop} variant="outline" size="lg" icon={null}>
            Back to Shop
          </PillButton>
        </EmptyState>
      </div>
    );
  }

  const title = category ? category.name : 'Shop by Category';
  return (
    <>
      <Breadcrumbs
        items={[
          { label: 'Home', to: paths.home },
          { label: 'Shop Dresses', to: paths.shop },
          { label: category ? category.name : 'All Dresses' },
        ]}
      />
      <div className="wrap" style={{ padding: '20px 24px 80px' }}>
        <SectionTitle as="h1" subtitle={category ? `${category.name} from our partner boutiques` : 'Every dress from our partner boutiques'} viewAllTo={isAll ? undefined : paths.shopCategory(ALL_CATEGORY)}>
          {title}
        </SectionTitle>
        <CategoryPills current={categoryId} />

        <GridContainer spacing={3} sx={{ mt: 3.5 }}>
          <GridItem size={{ xs: 12, md: 4, lg: 3 }}>
            <FilterSidebar category={categoryId} filters={filters} onChange={setFilters} onClear={() => setFilters(EMPTY_FILTERS)} />
          </GridItem>
          <GridItem size={{ xs: 12, md: 8, lg: 9 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 12,
                marginBottom: 20,
                padding: '10px 10px 10px 18px',
                borderRadius: 999,
                background: brand.lavenderCard,
                border: `1px solid ${brand.cardBorder}`,
              }}
            >
              <p role="status" style={{ margin: 0, fontSize: 15, color: colors.textBody }}>
                Showing <b style={{ color: brand.heading }}>{products.length}</b> of {base.length} dress{base.length === 1 ? '' : 'es'}
              </p>
              <SortSelect value={sort} onChange={setSort} />
            </div>
            {products.length > 0 ? (
              <ProductGrid products={products} columns={3} label={`${title} dresses`} />
            ) : (
              <EmptyState icon="filter" title="No dresses match these filters" text="Try removing a filter or two to see more styles.">
                <PillButton onClick={() => setFilters(EMPTY_FILTERS)} icon={null}>
                  Clear filters
                </PillButton>
              </EmptyState>
            )}
          </GridItem>
        </GridContainer>
      </div>
    </>
  );
}
