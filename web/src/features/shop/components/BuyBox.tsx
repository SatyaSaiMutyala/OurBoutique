import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BoutiqueLogo, inr, PillButton, RatingLine, rs, TagChip } from '../../../components/brand';
import { Icon } from '../../../components/common';
import { useSnackbar } from '../../../components/feedback';
import { paths } from '../../../constants/routes';
import { findBoutique } from '../../../data/boutiques';
import { discountPct, findShopCategory, SIZES, type Product, type Size } from '../../../data/shop';
import { useCart, useWishlist } from '../../../store';
import { buyNowPath } from '../../cart/useCheckout';
import { brand, colors, fonts } from '../../../theme/tokens';
import { ShopPerks } from './ShopPerks';
import { serifHeading, softCard } from './ui';

const MAX_QTY = 10;

const stepBtn = {
  width: 40,
  height: 40,
  border: 'none',
  borderRadius: 20,
  background: brand.chipTile,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
} as const;

/** Right column of the product page: title, price, size, quantity, Add to Bag / Buy Now, seller and details. */
export function BuyBox({ product }: { product: Product }) {
  const navigate = useNavigate();
  const { add } = useCart();
  const wishlist = useWishlist();
  const saved = wishlist.has(product.id);
  const { showError, showSuccess } = useSnackbar();
  const [size, setSize] = useState<Size | null>(null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const boutique = findBoutique(product.boutiqueId);
  const category = findShopCategory(product.categoryId);

  /** Size chosen and enough pieces left (the server checks again at checkout). */
  const canBuy = () => {
    const problem =
      product.stock === 0
        ? `${product.name} is sold out right now.`
        : !size
          ? 'Please select a size'
          : qty > product.stock
            ? `Only ${product.stock} ${product.stock === 1 ? 'piece' : 'pieces'} left · lower the quantity.`
            : null;
    if (problem) showError(problem);
    return !problem;
  };

  const addToBag = () => {
    if (!canBuy() || !size) return false;
    add(product.id, size, qty);
    return true;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="fu d1">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          {category && (
            <Link to={paths.shopCategory(category.id)} aria-label={`More ${category.name}`}>
              <TagChip>{category.name}</TagChip>
            </Link>
          )}
          {boutique && (
            <Link to={paths.boutique(boutique.id)} style={{ fontSize: 14.5, fontWeight: 600, color: brand.magenta }}>
              by {boutique.name}
            </Link>
          )}
        </div>
        <h1 style={{ margin: '12px 0 10px', fontFamily: fonts.heading, fontWeight: 700, fontSize: 'clamp(28px, 2.6vw, 38px)', lineHeight: 1.2, color: brand.heading }}>
          {product.name}
        </h1>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <RatingLine rating={product.rating} reviews={String(product.reviews)} size={15} />
          <button
            type="button"
            aria-pressed={saved}
            onClick={() => {
              wishlist.toggle(product.id);
              showSuccess(saved ? 'Removed from Saved' : 'Saved · find it in My Account → Saved');
            }}
            className="press"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              height: 38,
              padding: '0 14px',
              borderRadius: 999,
              border: `1.5px solid ${saved ? brand.magenta : brand.cardBorder}`,
              background: saved ? brand.pinkCard : '#fff',
              color: brand.magenta,
              fontFamily: fonts.body,
              fontSize: 14,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <Icon name="heart" size={17} color={brand.magenta} fill={saved ? brand.magenta : undefined} strokeWidth={2} />
            {saved ? 'Saved' : 'Save'}
          </button>
        </div>
      </div>

      <section aria-label="Price" className="fu d2" style={{ ...softCard, padding: '18px 22px' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', gap: 12 }}>
          <span style={{ fontSize: 32, fontWeight: 700, color: colors.text }}>{rs(product.price)}</span>
          <span style={{ fontSize: 17, color: colors.textMuted }}>
            MRP: <s>{inr(product.mrp)}</s>
          </span>
          <span style={{ fontSize: 17, fontWeight: 700, color: brand.magenta }}>{discountPct(product)}% off</span>
        </div>
        <p style={{ margin: '4px 0 0', fontSize: 13.5, color: colors.textMuted }}>
          Inclusive of all taxes · You save {inr(product.mrp - product.price)}
        </p>
      </section>

      <section aria-labelledby="size-title" className="fu d3">
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
          <h2 id="size-title" style={serifHeading(20)}>
            Select Size
          </h2>
          <span style={{ fontSize: 14, color: size ? brand.plum : colors.textMuted, fontWeight: size ? 600 : 400 }}>
            {size ? `Size ${size} selected` : 'Required'}
          </span>
        </div>
        <div role="group" aria-labelledby="size-title" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 12 }}>
          {SIZES.map(s => {
            const available = product.sizes.includes(s);
            const on = s === size;
            return (
              <button
                key={s}
                type="button"
                aria-pressed={on}
                aria-label={available ? `Size ${s}` : `Size ${s}, sold out`}
                disabled={!available}
                onClick={() => setSize(s)}
                className="press"
                style={{
                  minWidth: 58,
                  height: 46,
                  padding: '0 14px',
                  borderRadius: 999,
                  border: `1.5px solid ${on ? brand.plum : brand.cardBorder}`,
                  background: on ? brand.plum : available ? '#fff' : '#F6F0F3',
                  color: on ? '#fff' : available ? colors.text : colors.textFaint,
                  textDecoration: available ? 'none' : 'line-through',
                  fontFamily: fonts.body,
                  fontSize: 15,
                  fontWeight: 600,
                  cursor: available ? 'pointer' : 'not-allowed',
                }}
              >
                {s}
              </button>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="qty-title" className="fu d4" style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <h2 id="qty-title" style={serifHeading(20)}>
          Quantity
        </h2>
        <div role="group" aria-labelledby="qty-title" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 4, borderRadius: 999, border: `1px solid ${brand.cardBorder}` }}>
          <button type="button" aria-label="Decrease quantity" disabled={qty <= 1} onClick={() => setQty(q => Math.max(1, q - 1))} style={{ ...stepBtn, opacity: qty <= 1 ? 0.45 : 1 }}>
            <Icon name="minus" size={18} color={brand.plum} strokeWidth={2.2} />
          </button>
          <output aria-live="polite" aria-label="Quantity" style={{ minWidth: 22, textAlign: 'center', fontSize: 17, fontWeight: 700, color: colors.text }}>
            {qty}
          </output>
          <button
            type="button"
            aria-label="Increase quantity"
            disabled={qty >= MAX_QTY}
            onClick={() => setQty(q => Math.min(MAX_QTY, q + 1))}
            style={{ ...stepBtn, opacity: qty >= MAX_QTY ? 0.45 : 1 }}
          >
            <Icon name="plus" size={18} color={brand.plum} strokeWidth={2.2} />
          </button>
        </div>
      </section>

      <div className="fu d5" style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
        <PillButton
          variant="outline"
          size="lg"
          icon="bag"
          style={{ flex: '1 1 200px' }}
          onClick={() => {
            if (addToBag()) {
              setAdded(true);
              showSuccess(`Added to bag · Size ${size}${qty > 1 ? ` × ${qty}` : ''}`);
            }
          }}
        >
          Add to Bag
        </PillButton>
        <PillButton
          size="lg"
          shine
          style={{ flex: '1 1 200px' }}
          onClick={() => {
            if (!canBuy() || !size) return;
            navigate(buyNowPath(product.id, size, qty));
          }}
        >
          Buy Now
        </PillButton>
      </div>
      {added && (
        <p role="status" style={{ margin: '-8px 0 0', display: 'flex', alignItems: 'center', gap: 8, fontSize: 14.5, color: colors.success }}>
          <Icon name="check" size={18} color={colors.success} strokeWidth={2.4} />
          Added to your bag.
          <Link to={paths.cart} style={{ color: brand.magenta, fontWeight: 700 }}>
            Go to Bag →
          </Link>
        </p>
      )}

      <ShopPerks compact />

      {boutique && (
        <section aria-label="Seller" style={{ ...softCard, padding: 18, display: 'flex', alignItems: 'center', gap: 14 }}>
          <BoutiqueLogo name={boutique.name} size={58} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, color: colors.textMuted }}>Sold by</div>
            <div style={{ fontSize: 16.5, fontWeight: 700, color: colors.text }}>{boutique.name}</div>
            <div style={{ fontSize: 13.5, color: colors.textMuted }}>
              {boutique.area}, Hyderabad · ★ {boutique.rating.toFixed(1)}
            </div>
          </div>
          <PillButton to={paths.boutique(boutique.id)} variant="outline" size="sm" ariaLabel={`Explore ${boutique.name}`}>
            Explore Store
          </PillButton>
        </section>
      )}

      <section aria-labelledby="details-title">
        <h2 id="details-title" style={{ ...serifHeading(20), marginBottom: 10 }}>
          Product Details
        </h2>
        <p style={{ margin: 0, fontSize: 15.5, lineHeight: 1.65, color: colors.textBody }}>{product.description}</p>
        <dl style={{ margin: '14px 0 0', display: 'grid', gridTemplateColumns: 'max-content 1fr', gap: '8px 18px', fontSize: 14.5 }}>
          <dt style={{ color: colors.textMuted }}>Fabric</dt>
          <dd style={{ margin: 0, color: colors.text }}>{product.fabric}</dd>
          <dt style={{ color: colors.textMuted }}>Category</dt>
          <dd style={{ margin: 0, color: colors.text }}>{category?.name ?? '—'}</dd>
          <dt style={{ color: colors.textMuted }}>Sizes</dt>
          <dd style={{ margin: 0, color: colors.text }}>{product.sizes.join(', ')}</dd>
          <dt style={{ color: colors.textMuted }}>Returns</dt>
          <dd style={{ margin: 0, color: colors.text }}>Easy 7-day returns &amp; exchange</dd>
        </dl>
      </section>
    </div>
  );
}
