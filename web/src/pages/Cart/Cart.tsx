import { Box } from '@mui/material';
import { Link } from 'react-router-dom';
import { PillButton, rs, SectionTitle } from '../../components/brand';
import { Icon } from '../../components/common';
import { useSnackbar } from '../../components/feedback';
import { GridContainer, GridItem } from '../../components/layout';
import { paths } from '../../constants/routes';
import { SHOP_DELIVERY_NOTE } from '../../data/shop';
import { CartLineItem, DeliveryStrip, EmptyState, plural, PriceSummary, SavingsBanner } from '../../features/cart';
import { useCart } from '../../store';
import { brand, colors } from '../../theme/tokens';

/** Desktop "My Bag" (/cart): line items on the left, sticky Price details + Place Order on the right. */
export function Cart() {
  const { items, count, total, mrpTotal, savings, setQty, remove } = useCart();
  const { showInfo } = useSnackbar();

  if (items.length === 0) {
    return (
      <Box component="section" className="wrap" sx={{ pt: 5, pb: 10 }}>
        <Box sx={{ maxWidth: 720, mx: 'auto' }}>
          <EmptyState
            as="h1"
            title="Your bag is empty"
            text="Ready-made outfits from our partner boutiques, with free delivery."
            actions={
              <PillButton to={paths.shop} size="lg">
                Shop Dresses
              </PillButton>
            }
          />
        </Box>
      </Box>
    );
  }

  return (
    <Box component="section" className="wrap" sx={{ pt: 5, pb: 10 }}>
      <SectionTitle as="h1" subtitle={plural(count, 'item')} viewAllTo={paths.shop} viewAllLabel="Continue Shopping">
        My Bag
      </SectionTitle>
      <GridContainer columnSpacing={{ md: 3, lg: 4 }} rowSpacing={3}>
        <GridItem size={{ xs: 12, md: 7, lg: 8 }} sx={{ minWidth: 0 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <div className="fu">
              <DeliveryStrip>{SHOP_DELIVERY_NOTE} · no platform fee</DeliveryStrip>
            </div>
            <ul aria-label="Items in your bag" style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
              {items.map((item, i) => (
                <CartLineItem
                  key={`${item.product.id}-${item.size}`}
                  className={`fu d${Math.min(i + 1, 9)}`}
                  item={item}
                  onQty={qty => setQty(item.product.id, item.size, qty)}
                  onRemove={() => {
                    remove(item.product.id, item.size);
                    showInfo(`${item.product.name} removed from bag`);
                  }}
                />
              ))}
            </ul>
          </Box>
        </GridItem>
        <GridItem size={{ xs: 12, md: 5, lg: 4 }}>
          <Box className="fu d2" sx={{ position: 'sticky', top: 96, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <PriceSummary mrpTotal={mrpTotal} total={total} count={count}>
              <SavingsBanner savings={savings} />
              <PillButton to={paths.checkout} size="lg" fullWidth shine ariaLabel={`Place Order, ${rs(total)}`}>
                Place Order
              </PillButton>
            </PriceSummary>
            <p style={{ margin: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 13.5, color: colors.textMuted }}>
              <Icon name="shieldCheck" size={16} color={colors.textMuted} strokeWidth={1.9} />
              100% secure payments · Easy returns
            </p>
            <Link to={paths.shop} style={{ alignSelf: 'center', fontSize: 15, fontWeight: 700, color: brand.magenta }}>
              Add more dresses
            </Link>
          </Box>
        </GridItem>
      </GridContainer>
    </Box>
  );
}
