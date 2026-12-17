import { PillButton, rs } from '../../../components/brand';
import { Icon } from '../../../components/common';
import { paths } from '../../../constants/routes';
import { useCart } from '../../../store';
import { brand, colors } from '../../../theme/tokens';
import { cardTitle } from './panelStyles';

/** Account overview "My Bag" card: peach band · bag thumbnails · count & total · View Bag / Shop Dresses. */
export function MyBagCard({ className = 'fu d4' }: { className?: string }) {
  const { items, count, total } = useCart();
  const empty = items.length === 0;
  return (
    <section
      aria-labelledby="account-bag"
      className={className}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 20,
        flexWrap: 'wrap',
        padding: '20px 24px',
        borderRadius: 18,
        background: brand.heroPeach,
        border: `1px solid ${brand.cardBorder}`,
        boxShadow: brand.cardShadow,
      }}
    >
      <span
        aria-hidden
        style={{ width: 56, height: 56, flex: '0 0 56px', borderRadius: 16, background: colors.white, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <Icon name="bag" size={28} color={brand.plum} strokeWidth={1.8} />
      </span>
      <div style={{ flex: '1 1 220px', minWidth: 0 }}>
        <h2 id="account-bag" style={cardTitle(20)}>
          My Bag
        </h2>
        <p style={{ margin: '4px 0 0', fontSize: 14.5, color: colors.textMuted }}>
          {empty ? 'Your bag is empty — ready-made outfits with free delivery.' : `${count} item${count === 1 ? '' : 's'} · ${rs(total)} · free delivery`}
        </p>
      </div>
      {!empty && (
        <span aria-hidden style={{ display: 'flex' }}>
          {items.slice(0, 3).map((i, idx) => (
            <img
              key={`${i.product.id}-${i.size}`}
              src={i.product.image}
              alt=""
              loading="lazy"
              style={{
                width: 48,
                height: 58,
                marginLeft: idx ? -14 : 0,
                borderRadius: 10,
                objectFit: 'cover',
                objectPosition: 'top',
                border: `2px solid ${colors.white}`,
                background: brand.productBg,
              }}
            />
          ))}
        </span>
      )}
      {empty ? (
        <PillButton to={paths.shop}>Shop Dresses</PillButton>
      ) : (
        <PillButton to={paths.cart} ariaLabel="View my bag">
          View Bag
        </PillButton>
      )}
    </section>
  );
}
