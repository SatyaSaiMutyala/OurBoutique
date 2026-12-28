import { SectionTitle } from '../../components/brand';
import { paths } from '../../constants/routes';
import { PRODUCTS } from '../../data/shop';
import { CustomStitchPromo, ProductGrid, ShopCategoryCards, ShopHero, ShopPerks, TopBoutiquesRow } from '../../features/shop';


const section = { marginTop: 56 } as const;

/** Desktop Shop Now home (web/design/mobile-v2/03-home-shop.png, website form). */
export function Shop() {
  // The shop's dresses as loaded (most popular first): the top four, then the next four.
  const TRENDING = PRODUCTS.slice(0, 4);
  const NEW_ARRIVALS = PRODUCTS.slice(4, 8);
  return (
    <div className="wrap" style={{ padding: '28px 24px 72px' }}>
      <ShopHero />

      <div style={{ marginTop: 28 }}>
        <ShopPerks />
      </div>

      <section aria-labelledby="shop-category-title" style={section}>
        <SectionTitle id="shop-category-title" viewAllTo={paths.shopCategory('all')} subtitle="Ready-to-wear styles from our partner boutiques">
          Shop by Category
        </SectionTitle>
        <ShopCategoryCards />
      </section>

      <section aria-labelledby="trending-title" style={section}>
        <SectionTitle id="trending-title" viewAllTo={paths.shopCategory('all')} subtitle="Most-loved dresses this week">
          Trending Now
        </SectionTitle>
        <ProductGrid products={TRENDING} label="Trending dresses" />
      </section>

      <div style={section}>
        <CustomStitchPromo />
      </div>

      {NEW_ARRIVALS.length > 0 && (
        <section aria-labelledby="new-arrivals-title" style={section}>
          <SectionTitle id="new-arrivals-title" viewAllTo={paths.shopCategory('all')} subtitle="Fresh festive looks, just in from our boutiques">
            New Arrivals
          </SectionTitle>
          <ProductGrid products={NEW_ARRIVALS} label="New arrivals" />
        </section>
      )}

      <section aria-labelledby="top-boutiques-title" style={section}>
        <SectionTitle id="top-boutiques-title" viewAllTo={paths.boutiques} subtitle="Shop directly from Hyderabad’s best-rated boutiques">
          Top Boutiques
        </SectionTitle>
        <TopBoutiquesRow />
      </section>
    </div>
  );
}
