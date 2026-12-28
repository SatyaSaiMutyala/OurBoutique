import { Link, useParams } from 'react-router-dom';
import { Icon } from '../../../components/common';
import { paths } from '../../../constants/routes';
import { findShopCategory, productsIn, SHOP_CATEGORIES } from '../../../data/shop';
import { AppHeader, AppScreen } from '../../components';
import { PillButton, ProductCard } from '../../components/brand';
import { app } from '../../theme';
import { fadeInUp } from '../HomeScreen/components/anim';

const ALL = 'all';
/** Read at render: the admin's categories. */
const chips = () => [{ id: ALL, name: 'All' }, ...SHOP_CATEGORIES.map(c => ({ id: c.id as string, name: c.name }))];

/** Horizontal category switcher under the title row (current one in plum). */
function CategoryChips({ current }: { current: string }) {
  return (
    <nav aria-label="Dress categories">
      <ul
        className="no-scrollbar"
        style={{ listStyle: 'none', margin: 0, padding: '2px 14px 10px', display: 'flex', gap: 8, overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}
      >
        {chips().map(c => {
          const on = c.id === current;
          return (
            <li key={c.id} style={{ flex: '0 0 auto' }}>
              <Link
                to={paths.shopCategory(c.id)}
                replace
                aria-current={on ? 'page' : undefined}
                className="press"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  height: 32,
                  padding: '0 14px',
                  borderRadius: 999,
                  background: on ? app.brand.plum : app.brand.tagBg,
                  color: on ? '#fff' : app.brand.tagText,
                  fontFamily: app.fonts.sans,
                  fontSize: 13,
                  fontWeight: on ? 600 : 500,
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                }}
              >
                {c.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

const viewAll = (
  <Link
    to={paths.shopCategory(ALL)}
    style={{ fontFamily: app.fonts.sans, fontSize: 16, color: '#8E4A88', textDecoration: 'none', whiteSpace: 'nowrap' }}
  >
    View All
  </Link>
);

/** Product grid (web/design/mobile-v2/04-shop-category.png). `all` = every dress. */
export function ShopCategoryScreen() {
  const { categoryId = ALL } = useParams();
  const isAll = categoryId === ALL;
  const category = isAll ? undefined : findShopCategory(categoryId);

  if (!isAll && !category) {
    return (
      <AppScreen header={<AppHeader title="Category not found" backTo={paths.shop} />} padding="40px 24px">
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center' }}>
          <span style={{ width: 64, height: 64, borderRadius: 32, background: app.brand.chipTile, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="hanger" size={30} color={app.brand.plum} strokeWidth={1.8} />
          </span>
          <h2 style={{ margin: 0, fontFamily: app.fonts.serif, fontSize: 20, fontWeight: 700, color: app.brand.heading }}>We couldn’t find that category</h2>
          <p style={{ margin: 0, fontFamily: app.fonts.sans, fontSize: 14, color: app.brand.textMuted }}>It may have moved. Browse all our dresses instead.</p>
          <PillButton to={paths.shopCategory(ALL)}>Browse all dresses</PillButton>
        </div>
      </AppScreen>
    );
  }

  const products = productsIn(category?.id);
  return (
    <AppScreen
      header={
        <AppHeader title={category ? category.name : 'Shop by Category'} backTo={paths.shop} right={isAll ? undefined : viewAll}>
          <CategoryChips current={categoryId} />
        </AppHeader>
      }
      padding={`2px ${app.brand.gutter}px 24px`}
    >
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
        {products.map((p, i) => (
          <ProductCard key={p.id} product={p} className={fadeInUp(Math.min(i + 1, 9))} />
        ))}
      </div>
    </AppScreen>
  );
}
