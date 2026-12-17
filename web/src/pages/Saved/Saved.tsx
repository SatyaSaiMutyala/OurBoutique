import { Box } from '@mui/material';
import { PillButton, SectionTitle } from '../../components/brand';
import { GridContainer, GridItem } from '../../components/layout';
import { Breadcrumbs } from '../../components/layout/Breadcrumbs';
import { paths } from '../../constants/routes';
import { EmptyState, ProductGrid } from '../../features/shop';
import { TailorCard } from '../../features/tailoring/components/TailorCard';
import { useBooking, useSavedBoutiques, useWishlist } from '../../store';

/** Desktop "Saved" (/saved): dresses hearted on product pages and boutiques saved on boutique pages. */
export function Saved() {
  const { products } = useWishlist();
  const { boutiques } = useSavedBoutiques();
  const { selectBoutique } = useBooking();
  const n = products.length;
  const b = boutiques.length;
  return (
    <>
      <Breadcrumbs items={[{ label: 'Home', to: paths.home }, { label: 'My Account', to: paths.account() }, { label: 'Saved' }]} />
      <Box component="section" className="wrap" sx={{ pt: 3, pb: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
        {n > 0 && (
          <div>
            <SectionTitle as="h1" subtitle={`${n} dress${n === 1 ? '' : 'es'} you loved`} viewAllTo={paths.shopCategory('all')} viewAllLabel="Shop more">
              Saved dresses
            </SectionTitle>
            <ProductGrid products={products} label="Saved dresses" />
          </div>
        )}
        {b > 0 && (
          <section aria-labelledby="saved-boutiques-title">
            <SectionTitle
              id="saved-boutiques-title"
              as={n ? 'h2' : 'h1'}
              subtitle={`${b} boutique${b === 1 ? '' : 's'} you saved`}
              viewAllTo={paths.tailoring}
              viewAllLabel="Find more"
            >
              Saved boutiques
            </SectionTitle>
            <GridContainer component="ul" aria-label="Saved boutiques" spacing={2.5} sx={{ listStyle: 'none', m: 0, p: 0 }}>
              {boutiques.map((boutique, i) => (
                <GridItem key={boutique.id} component="li" size={{ xs: 12, sm: 6, lg: 4 }} className={`fu d${Math.min(i + 1, 9)}`}>
                  <TailorCard boutique={boutique} onSelect={() => selectBoutique(boutique.id)} />
                </GridItem>
              ))}
            </GridContainer>
          </section>
        )}
        {n === 0 && b === 0 && (
          <EmptyState as="h1" icon="heart" title="No saved dresses yet" text="Tap Save on any dress or boutique to keep it here for later.">
            <PillButton to={paths.shopCategory('all')} size="lg">
              Browse dresses
            </PillButton>
            <PillButton to={paths.tailoring} size="lg" variant="outline" icon={null}>
              Find a tailor
            </PillButton>
          </EmptyState>
        )}
        {n === 0 && b > 0 && (
          <EmptyState as="h2" icon="heart" title="No saved dresses yet" text="Tap Save on any dress to keep it here for later.">
            <PillButton to={paths.shopCategory('all')} size="lg">
              Browse dresses
            </PillButton>
          </EmptyState>
        )}
      </Box>
    </>
  );
}
