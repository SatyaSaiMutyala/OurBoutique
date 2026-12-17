import { Link, useParams } from 'react-router-dom';
import { PillButton, SectionTitle } from '../../components/brand';
import { Breadcrumbs } from '../../components/layout/Breadcrumbs';
import { GridContainer, GridItem } from '../../components/layout/GridContainer';
import { paths } from '../../constants/routes';
import { findBoutique } from '../../data/boutiques';
import { findProduct, findShopCategory, PRODUCTS, type Product as ProductT } from '../../data/shop';
import { BuyBox, EmptyState, ProductGallery, ProductGrid } from '../../features/shop';
import { brand } from '../../theme/tokens';

function ProductDetail({ product }: { product: ProductT }) {
  const category = findShopCategory(product.categoryId);
  const boutique = findBoutique(product.boutiqueId);
  const fromBoutique = PRODUCTS.filter(p => p.boutiqueId === product.boutiqueId && p.id !== product.id).slice(0, 4);
  const shown = new Set([product.id, ...fromBoutique.map(p => p.id)]);
  const similar = [
    ...PRODUCTS.filter(p => p.categoryId === product.categoryId && !shown.has(p.id)),
    ...PRODUCTS.filter(p => p.categoryId !== product.categoryId && !shown.has(p.id)),
  ].slice(0, 4);

  return (
    <>
      <Breadcrumbs
        items={[
          { label: 'Home', to: paths.home },
          { label: 'Shop Dresses', to: paths.shop },
          ...(category ? [{ label: category.name, to: paths.shopCategory(category.id) }] : []),
          { label: product.name },
        ]}
      />
      <div className="wrap" style={{ padding: '24px 24px 80px' }}>
        <GridContainer spacing={{ md: 4, lg: 6 }}>
          <GridItem size={{ xs: 12, md: 6 }}>
            <ProductGallery product={product} />
          </GridItem>
          <GridItem size={{ xs: 12, md: 6 }}>
            <BuyBox product={product} />
          </GridItem>
        </GridContainer>

        {boutique && fromBoutique.length > 0 && (
          <section aria-labelledby="from-boutique-title" style={{ marginTop: 64 }}>
            <SectionTitle id="from-boutique-title" viewAllTo={paths.boutique(boutique.id)} viewAllLabel="Visit Store">
              {`More from ${boutique.name}`}
            </SectionTitle>
            <ProductGrid products={fromBoutique} label={`More from ${boutique.name}`} />
          </section>
        )}

        {similar.length > 0 && (
          <section aria-labelledby="similar-title" style={{ marginTop: 56 }}>
            <SectionTitle id="similar-title" viewAllTo={paths.shopCategory(product.categoryId)}>
              You may also like
            </SectionTitle>
            <ProductGrid products={similar} label="Similar dresses" />
          </section>
        )}
      </div>
    </>
  );
}

/** Desktop product page: gallery · buy box · more from the boutique · similar dresses. */
export function Product() {
  const { productId } = useParams();
  const product = findProduct(productId);
  if (!product) {
    return (
      <div className="wrap" style={{ padding: '48px 24px 80px' }}>
        <EmptyState as="h1" title="Product not found" text="This dress is no longer available — it may have sold out. Have a look at our other dresses.">
          <PillButton to={paths.shopCategory('all')} size="lg">
            Browse dresses
          </PillButton>
          <Link to={paths.shop} style={{ fontSize: 15, fontWeight: 600, color: brand.magenta }}>
            Back to Shop Dresses
          </Link>
        </EmptyState>
      </div>
    );
  }
  // Keyed: opening another dress resets size, quantity and gallery.
  return <ProductDetail key={product.id} product={product} />;
}
