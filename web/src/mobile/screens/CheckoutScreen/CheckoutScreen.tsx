import { Navigate } from 'react-router-dom';
import { Icon } from '../../../components/common';
import { paths } from '../../../constants/routes';
import { PAYMENT_METHODS } from '../../../data/payments';
import { SHOP_DELIVERY_NOTE } from '../../../data/shop';
import { AddressDialog } from '../../../features/account/components/AddressDialog';
import { blankAddress } from '../../../features/account/components/accountUtils';
import { useCheckout } from '../../../features/cart/useCheckout';
import { AppHeader, AppScreen, StickyFooter } from '../../components';
import { PillButton, rs, SectionTitle } from '../../components/brand';
import { app } from '../../theme';
import { PriceDetails } from '../CartScreen/components/PriceDetails';
import { RadioCard } from './components/RadioCard';

const tile = (bg: string) =>
  ({
    width: 42,
    height: 42,
    flex: '0 0 42px',
    borderRadius: 12,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: bg,
  }) as const;

/** Shop checkout: delivery address · order summary · payment method · bill → Pay (not in the design images). */
export function CheckoutScreen() {
  const co = useCheckout();
  const { items, count, total, mrpTotal, addresses, addressId, setAddressId, methodId, setMethodId, pay, paying } = co;

  if (co.placedId) return <Navigate to={paths.shopOrder(co.placedId)} replace />;
  if (!items.length) return <Navigate to={paths.cart} replace />;

  return (
    <AppScreen
      header={<AppHeader title={co.isBuyNow ? 'Buy Now' : 'Checkout'} subtitle={`${count} item${count === 1 ? '' : 's'} · ${rs(total)}`} backTo={co.backTo} hideActions />}
      padding={`8px ${app.brand.gutter}px 24px`}
      gap={22}
      footer={
        <StickyFooter caption="To pay" value={rs(total)}>
          <PillButton onClick={() => void pay()} disabled={paying} size="lg" fullWidth icon="lock">
            {`Pay ${rs(total)}`}
          </PillButton>
        </StickyFooter>
      }
    >
      <section aria-labelledby="co-address" className="fu d1">
        <SectionTitle id="co-address">Delivery address</SectionTitle>
        <div role="radiogroup" aria-labelledby="co-address" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {addresses.map(a => (
            <RadioCard
              key={a.id}
              name="address"
              value={a.id}
              label={`${a.label}: ${a.line1}, ${a.area}`}
              checked={addressId === a.id}
              onSelect={() => setAddressId(a.id)}
              leading={
                <span aria-hidden style={tile(app.brand.chipTile)}>
                  <Icon name={a.label === 'Work' ? 'store' : 'home'} size={21} color={app.brand.plum} strokeWidth={1.9} />
                </span>
              }
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 600 }}>
                {a.label}
                {a.isDefault && (
                  <span style={{ fontSize: 11, fontWeight: 600, color: app.brand.tagText, background: app.brand.tagBg, borderRadius: 999, padding: '2px 8px' }}>
                    Default
                  </span>
                )}
              </span>
              <span style={{ display: 'block', fontSize: 13.5, color: app.brand.textMuted, marginTop: 3, lineHeight: 1.35 }}>
                {a.line1}, {a.area}, {a.city} {a.pincode}
              </span>
            </RadioCard>
          ))}
          <button
            type="button"
            onClick={co.openAddAddress}
            className="press"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              height: 46,
              borderRadius: 16,
              border: `1.5px dashed ${app.colors.borderDashed}`,
              background: app.brand.lavenderCard,
              color: app.brand.magenta,
              fontFamily: app.fonts.sans,
              fontSize: 14.5,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <Icon name="plus" size={18} color={app.brand.magenta} strokeWidth={2.2} />
            Add new address
          </button>
        </div>
      </section>

      <section aria-labelledby="co-summary" className="fu d2">
        <SectionTitle id="co-summary" viewAllTo={co.backTo} viewAllLabel="Edit">
          Order summary
        </SectionTitle>
        <ul
          style={{
            listStyle: 'none',
            margin: 0,
            padding: '4px 14px',
            borderRadius: 16,
            background: app.brand.lavenderCard,
            border: `1px solid ${app.brand.cardBorder}`,
          }}
        >
          {items.map((i, idx) => (
            <li
              key={`${i.product.id}-${i.size}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '10px 0',
                borderTop: idx ? `1px solid ${app.brand.divider}` : 'none',
                fontFamily: app.fonts.sans,
              }}
            >
              <img
                src={i.product.image}
                alt=""
                style={{ width: 46, height: 56, borderRadius: 10, objectFit: 'cover', objectPosition: 'top', background: app.brand.productBg, flex: '0 0 46px' }}
              />
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: 'block', fontSize: 14.5, fontWeight: 600, color: app.brand.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {i.product.name}
                </span>
                <span style={{ display: 'block', fontSize: 13, color: app.brand.textMuted, marginTop: 2 }}>
                  Size {i.size} · Qty {i.qty}
                </span>
              </span>
              <span style={{ fontSize: 15, fontWeight: 700, color: app.brand.text }}>{rs(i.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <p style={{ margin: '10px 2px 0', display: 'flex', alignItems: 'center', gap: 6, fontFamily: app.fonts.sans, fontSize: 13.5, color: app.colors.success, fontWeight: 600 }}>
          <Icon name="truck" size={17} color={app.colors.success} strokeWidth={2} />
          {SHOP_DELIVERY_NOTE}
        </p>
      </section>

      <section aria-labelledby="co-payment" className="fu d3">
        <SectionTitle id="co-payment">Payment method</SectionTitle>
        <div role="radiogroup" aria-labelledby="co-payment" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {PAYMENT_METHODS.map(m => (
            <RadioCard
              key={m.id}
              name="payment"
              value={m.id}
              label={m.label}
              checked={methodId === m.id}
              onSelect={() => setMethodId(m.id)}
              leading={
                <span aria-hidden style={{ ...tile(m.tint), color: m.tone, fontFamily: app.fonts.sans, fontWeight: 800, fontSize: 16 }}>
                  {m.glyph}
                </span>
              }
            >
              <span style={{ display: 'block', fontSize: 15, fontWeight: 600 }}>{m.label}</span>
              <span style={{ display: 'block', fontSize: 13, color: app.brand.textMuted, marginTop: 2 }}>{m.sub}</span>
            </RadioCard>
          ))}
        </div>
      </section>

      <div className="fu d4">
        <PriceDetails mrpTotal={mrpTotal} total={total} count={count} />
      </div>
      <p style={{ margin: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontFamily: app.fonts.sans, fontSize: 12.5, color: app.brand.textMuted }}>
        <Icon name="shieldCheck" size={15} color={app.brand.textMuted} strokeWidth={1.9} />
        100% secure payments · No platform fee
      </p>
      {co.addingAddress && <AddressDialog address={blankAddress()} isNew onClose={co.closeAddAddress} onSave={co.saveAddress} />}
    </AppScreen>
  );
}
