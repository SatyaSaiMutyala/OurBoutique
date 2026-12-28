import { Box } from '@mui/material';
import { Navigate } from 'react-router-dom';
import { PillButton, rs, SectionTitle } from '../../components/brand';
import { Icon } from '../../components/common';
import { GridContainer, GridItem } from '../../components/layout';
import { paths } from '../../constants/routes';
import { PAYMENT_METHODS } from '../../data/payments';
import { SHOP_DELIVERY_NOTE } from '../../data/shop';
import { AddressDialog } from '../../features/account/components/AddressDialog';
import { blankAddress } from '../../features/account/components/accountUtils';
import { iconTile, plural, PriceSummary, RadioCard, SavingsBanner, ShopItemsList, useCheckout, whiteCard } from '../../features/cart';
import { brand, colors } from '../../theme/tokens';

/**
 * Desktop shop checkout (/checkout, or /checkout?buy=… for "Buy Now"): delivery address + payment method
 * radio cards on the left, order summary + bill + Pay on the right. Same behaviour as the phone CheckoutScreen.
 */
export function Checkout() {
  const co = useCheckout();
  const { items, count, total, mrpTotal, savings, addresses, addressId, setAddressId, methodId, setMethodId, pay, paying } = co;

  if (co.placedId) return <Navigate to={paths.shopOrder(co.placedId)} replace />;
  if (!items.length) return <Navigate to={paths.cart} replace />;

  return (
    <Box component="section" className="wrap" sx={{ pt: 5, pb: 10 }}>
      <SectionTitle as="h1" subtitle={`${plural(count, 'item')} · ${rs(total)}`} viewAllTo={co.backTo} viewAllLabel={co.isBuyNow ? 'Back to dress' : 'Back to bag'}>
        {co.isBuyNow ? 'Buy Now' : 'Checkout'}
      </SectionTitle>
      <GridContainer columnSpacing={{ md: 3, lg: 4 }} rowSpacing={3}>
        <GridItem size={{ xs: 12, md: 7, lg: 8 }} sx={{ minWidth: 0 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4.5 }}>
            <section aria-labelledby="co-address" className="fu d1">
              <SectionTitle id="co-address" as="h2">
                Delivery address
              </SectionTitle>
              <GridContainer spacing={2} role="radiogroup" aria-labelledby="co-address">
                {addresses.map(a => (
                  <GridItem key={a.id} size={{ xs: 12, lg: 6 }}>
                    <RadioCard
                      name="address"
                      value={a.id}
                      label={`${a.label}: ${a.line1}, ${a.area}`}
                      checked={addressId === a.id}
                      onSelect={() => setAddressId(a.id)}
                      leading={
                        <span aria-hidden style={iconTile(brand.chipTile)}>
                          <Icon name={a.label === 'Work' ? 'store' : 'home'} size={22} color={brand.plum} strokeWidth={1.9} />
                        </span>
                      }
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16.5, fontWeight: 700 }}>
                        {a.label}
                        {a.isDefault && (
                          <span style={{ fontSize: 12, fontWeight: 600, color: brand.tagText, background: brand.tagBg, borderRadius: 999, padding: '2px 10px' }}>
                            Default
                          </span>
                        )}
                      </span>
                      <span style={{ display: 'block', fontSize: 14.5, color: colors.textMuted, marginTop: 4, lineHeight: 1.45 }}>
                        {a.line1}, {a.area}, {a.city} {a.pincode}
                      </span>
                    </RadioCard>
                  </GridItem>
                ))}
                <GridItem size={{ xs: 12, lg: 6 }}>
                  <button
                    type="button"
                    onClick={co.openAddAddress}
                    className="press"
                    style={{
                      width: '100%',
                      height: '100%',
                      minHeight: 72,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                      borderRadius: 18,
                      border: `1.5px dashed ${colors.borderAccent}`,
                      background: brand.lavenderCard,
                      color: brand.magenta,
                      fontSize: 15.5,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <Icon name="plus" size={19} color={brand.magenta} strokeWidth={2.2} />
                    Add new address
                  </button>
                </GridItem>
              </GridContainer>
            </section>

            <section aria-labelledby="co-payment" className="fu d2">
              <SectionTitle id="co-payment" as="h2">
                Payment method
              </SectionTitle>
              <GridContainer spacing={2} role="radiogroup" aria-labelledby="co-payment">
                {PAYMENT_METHODS.map(m => (
                  <GridItem key={m.id} size={{ xs: 12, lg: 6 }}>
                    <RadioCard
                      name="payment"
                      value={m.id}
                      label={m.label}
                      checked={methodId === m.id}
                      onSelect={() => setMethodId(m.id)}
                      leading={
                        <span aria-hidden style={{ ...iconTile(m.tint), color: m.tone, fontWeight: 800, fontSize: 17 }}>
                          {m.glyph}
                        </span>
                      }
                    >
                      <span style={{ display: 'block', fontSize: 16.5, fontWeight: 700 }}>{m.label}</span>
                      <span style={{ display: 'block', fontSize: 14, color: colors.textMuted, marginTop: 3 }}>{m.sub}</span>
                    </RadioCard>
                  </GridItem>
                ))}
              </GridContainer>
            </section>
          </Box>
        </GridItem>

        <GridItem size={{ xs: 12, md: 5, lg: 4 }}>
          <Box className="fu d3" sx={{ position: 'sticky', top: 96, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <section aria-labelledby="co-summary" style={{ ...whiteCard, padding: '18px 22px 8px' }}>
              <SectionTitle id="co-summary" as="h3" viewAllTo={co.backTo} viewAllLabel="Edit">
                Order summary
              </SectionTitle>
              <div style={{ marginTop: -10 }}>
                <ShopItemsList lines={items.map(i => ({ productId: i.product.id, size: i.size, qty: i.qty }))} />
              </div>
              <p style={{ margin: '4px 0 10px', display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, color: colors.success, fontWeight: 600 }}>
                <Icon name="truck" size={17} color={colors.success} strokeWidth={2} />
                {SHOP_DELIVERY_NOTE}
              </p>
            </section>
            <PriceSummary mrpTotal={mrpTotal} total={total} count={count} totalLabel="To pay">
              <SavingsBanner savings={savings} />
              <PillButton onClick={() => void pay()} disabled={paying} size="lg" fullWidth icon="lock" shine>
                {`Pay ${rs(total)}`}
              </PillButton>
            </PriceSummary>
            <p style={{ margin: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 13.5, color: colors.textMuted }}>
              <Icon name="shieldCheck" size={16} color={colors.textMuted} strokeWidth={1.9} />
              100% secure payments · No platform fee
            </p>
          </Box>
        </GridItem>
      </GridContainer>
      {co.addingAddress && <AddressDialog address={blankAddress()} isNew onClose={co.closeAddAddress} onSave={co.saveAddress} />}
    </Box>
  );
}
