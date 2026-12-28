import { ProductTile, SectionTitle } from '../../../components/brand';
import { GridContainer, GridItem } from '../../../components/layout';
import { paths } from '../../../constants/routes';
import { PRODUCTS } from '../../../data/shop';

/** The most-reviewed dresses of the shop. */

/** "Trending Now" — ready-made dresses from our boutiques (→ product pages, View All → /shop). */
export function TrendingNow() {
  const TRENDING = [...PRODUCTS].sort((a, b) => b.reviews - a.reviews).slice(0, 4);
  return (
    <section aria-labelledby="trending-title" style={{ marginTop: 56 }}>
      <SectionTitle id="trending-title" viewAllTo={paths.shopCategory('all')} subtitle="Ready-made dresses from our boutiques — free delivery.">
        Trending Now
      </SectionTitle>
      <GridContainer component="ul" aria-label="Trending dresses" spacing={2.5} sx={{ listStyle: 'none', m: 0, p: 0 }}>
        {TRENDING.map((p, i) => (
          <GridItem key={p.id} component="li" size={{ xs: 6, md: 3 }} className={`fu d${i + 1}`}>
            <ProductTile product={p} />
          </GridItem>
        ))}
      </GridContainer>
    </section>
  );
}
