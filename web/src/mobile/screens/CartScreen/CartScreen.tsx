import { Icon } from '../../../components/common';
import { useSnackbar } from '../../../components/feedback';
import { paths } from '../../../constants/routes';
import { SHOP_DELIVERY_NOTE } from '../../../data/shop';
import { useCart } from '../../../store';
import { AppHeader, AppScreen, StickyFooter } from '../../components';
import { PillButton, rs } from '../../components/brand';
import { app } from '../../theme';
import { CartLineCard } from './components/CartLineCard';
import { PriceDetails, SavingsBanner } from './components/PriceDetails';

/** Empty bag: soft bag illustration + "Shop Dresses". */
function EmptyBag() {
  return (
    <div className="fu" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '48px 12px 24px' }}>
      <span
        aria-hidden
        style={{
          width: 120,
          height: 120,
          borderRadius: '50%',
          background: app.brand.heroPink,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: app.brand.cardShadow,
        }}
      >
        <Icon name="bag" size={56} color={app.brand.plum} strokeWidth={1.6} />
      </span>
      <h2 style={{ margin: '22px 0 6px', fontFamily: app.fonts.serif, fontWeight: 700, fontSize: 21, color: app.brand.heading }}>Your bag is empty</h2>
      <p style={{ margin: '0 0 22px', fontFamily: app.fonts.sans, fontSize: 14.5, color: app.brand.textMuted, maxWidth: 280 }}>
        Ready-made outfits from our partner boutiques, with free delivery.
      </p>
      <PillButton to={paths.shop} size="lg">
        Shop Dresses
      </PillButton>
    </div>
  );
}

/** "My Bag" — the shop cart (not in the design images; same visual language). */
export function CartScreen() {
  const { items, count, total, mrpTotal, savings, setQty, remove } = useCart();
  const { showInfo } = useSnackbar();
  const empty = items.length === 0;

  return (
    <AppScreen
      header={<AppHeader title="My Bag" subtitle={empty ? undefined : `${count} item${count === 1 ? '' : 's'}`} backTo={paths.shop} />}
      padding={`8px ${app.brand.gutter}px 24px`}
      gap={16}
      footer={
        empty ? undefined : (
          <StickyFooter caption="Total amount" value={rs(total)}>
            <PillButton to={paths.checkout} size="lg" fullWidth>
              Checkout
            </PillButton>
          </StickyFooter>
        )
      }
    >
      {empty ? (
        <EmptyBag />
      ) : (
        <>
          <p
            className="fu"
            style={{
              margin: 0,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 14px',
              borderRadius: 14,
              background: app.brand.heroPeach,
              fontFamily: app.fonts.sans,
              fontSize: 14,
              color: app.brand.text,
            }}
          >
            <Icon name="truck" size={19} color={app.brand.plum} strokeWidth={1.9} />
            {SHOP_DELIVERY_NOTE} · no platform fee
          </p>
          <ul aria-label="Items in your bag" style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {items.map((item, i) => (
              <CartLineCard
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
          <SavingsBanner savings={savings} />
          <PriceDetails mrpTotal={mrpTotal} total={total} count={count} />
        </>
      )}
    </AppScreen>
  );
}
