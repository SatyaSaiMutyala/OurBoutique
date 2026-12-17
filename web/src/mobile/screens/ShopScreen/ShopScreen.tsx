import { paths } from '../../../constants/routes';
import { PRODUCTS, SHOP_CATEGORIES } from '../../../data/shop';
import { AppHeader, AppScreen } from '../../components';
import { CategoryTile, ProductCard, SectionTitle } from '../../components/brand';
import { app } from '../../theme';
import { ActionCards } from '../HomeScreen/components/ActionCards';
import { CustomPromo } from '../HomeScreen/components/CustomPromo';
import { HeroCard } from '../HomeScreen/components/HeroCard';
import { TopBoutiques } from '../HomeScreen/components/TopBoutiques';
import { fadeInUp } from '../HomeScreen/components/anim';
import { visuallyHidden } from '../HomeScreen/components/visuallyHidden';

const TRENDING = PRODUCTS.slice(0, 4);

/** Shop Dresses tab (web/design/mobile-v2/03-home-shop.png) + "Trending Now" products. */
export function ShopScreen() {
  return (
    <AppScreen header={<AppHeader />} stickyHeader={false} padding={`0 ${app.brand.gutter}px 24px`}>
      <h1 style={visuallyHidden}>Shop Dresses</h1>
      <HeroCard ctaLabel="Explore Now" ctaTo={paths.shopCategory('all')} />
      <ActionCards highlight="shop" />

      <section aria-labelledby="shop-category-title" style={{ marginTop: 20 }}>
        <SectionTitle id="shop-category-title" viewAllTo={paths.shopCategory('all')}>
          Shop by Category
        </SectionTitle>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 8 }}>
          {SHOP_CATEGORIES.slice(0, 4).map((c, i) => (
            <CategoryTile key={c.id} name={c.name} image={c.image} to={paths.shopCategory(c.id)} className={fadeInUp(i + 1)} />
          ))}
        </div>
      </section>

      <CustomPromo />

      <section aria-labelledby="trending-title" style={{ marginTop: 20 }}>
        <SectionTitle id="trending-title" viewAllTo={paths.shopCategory('all')}>
          Trending Now
        </SectionTitle>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
          {TRENDING.map((p, i) => (
            <ProductCard key={p.id} product={p} className={fadeInUp(i + 1)} />
          ))}
        </div>
      </section>

      <TopBoutiques />
    </AppScreen>
  );
}
