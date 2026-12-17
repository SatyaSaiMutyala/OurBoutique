import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../../../components/common';
import { inr, rs } from '../../../components/brand';
import { paths } from '../../../constants/routes';
import { findBoutique } from '../../../data/boutiques';
import { discountPct } from '../../../data/shop';
import type { CartItem } from '../../../store';
import { MAX_QTY } from '../../../store/shopState';
import { brand, colors } from '../../../theme/tokens';
import { whiteCard } from '../shopUi';

type Props = {
  item: CartItem;
  onQty: (qty: number) => void;
  onRemove: () => void;
  className?: string;
};

const stepBtn = (disabled: boolean): CSSProperties => ({
  width: 38,
  height: 38,
  border: 'none',
  background: 'transparent',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: disabled ? 'default' : 'pointer',
  opacity: disabled ? 0.35 : 1,
  padding: 0,
});

/** Desktop bag line: photo · name · boutique · size tag · qty stepper · Remove | price · struck MRP · % off. */
export function CartLineItem({ item, onQty, onRemove, className }: Props) {
  const { product, size, qty } = item;
  const boutique = findBoutique(product.boutiqueId);
  const off = discountPct(product);
  return (
    <li className={className} aria-label={`${product.name}, size ${size}`} style={{ ...whiteCard, display: 'flex', gap: 20, padding: 16 }}>
      <Link
        to={paths.product(product.id)}
        aria-label={`View ${product.name}`}
        style={{ flex: '0 0 128px', borderRadius: 14, overflow: 'hidden', background: brand.productBg, display: 'block' }}
      >
        <img src={product.image} alt="" loading="lazy" style={{ width: 128, height: 160, objectFit: 'cover', objectPosition: 'top', display: 'block' }} />
      </Link>
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', color: colors.text }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'flex-start' }}>
          <div style={{ minWidth: 0 }}>
            <Link to={paths.product(product.id)} style={{ display: 'block', fontSize: 18, fontWeight: 600, lineHeight: 1.3, color: colors.text }}>
              {product.name}
            </Link>
            {boutique && <div style={{ fontSize: 14, color: colors.textMuted, marginTop: 4 }}>by {boutique.name}</div>}
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                height: 26,
                marginTop: 10,
                padding: '0 12px',
                borderRadius: 999,
                background: brand.tagBg,
                color: brand.tagText,
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              Size: {size}
            </span>
          </div>
          <div style={{ textAlign: 'right', flex: '0 0 auto' }}>
            <div style={{ fontSize: 20, fontWeight: 700 }}>{rs(product.price * qty)}</div>
            <s style={{ display: 'block', fontSize: 14, color: colors.textMuted, marginTop: 2 }}>{inr(product.mrp * qty)}</s>
            {off > 0 && <div style={{ fontSize: 14, fontWeight: 700, color: colors.success, marginTop: 2 }}>{off}% off</div>}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginTop: 'auto', paddingTop: 14 }}>
          <div
            role="group"
            aria-label={`Quantity of ${product.name}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              borderRadius: 999,
              border: `1.5px solid ${colors.borderStrong}`,
              background: brand.lavenderCard,
            }}
          >
            <button
              type="button"
              aria-label={`Decrease quantity of ${product.name}`}
              disabled={qty <= 1}
              onClick={() => onQty(qty - 1)}
              className="press"
              style={stepBtn(qty <= 1)}
            >
              <Icon name="minus" size={17} color={brand.plum} strokeWidth={2.4} />
            </button>
            <output aria-live="polite" aria-label={`Quantity ${qty}`} style={{ minWidth: 28, textAlign: 'center', fontSize: 16, fontWeight: 700 }}>
              {qty}
            </output>
            <button
              type="button"
              aria-label={`Increase quantity of ${product.name}`}
              disabled={qty >= MAX_QTY}
              onClick={() => onQty(qty + 1)}
              className="press"
              style={stepBtn(qty >= MAX_QTY)}
            >
              <Icon name="plus" size={17} color={brand.plum} strokeWidth={2.4} />
            </button>
          </div>
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${product.name} from bag`}
            className="press"
            style={{
              border: 'none',
              background: 'transparent',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 2px',
              color: brand.magenta,
              fontSize: 15,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <Icon name="close" size={16} color={brand.magenta} strokeWidth={2.2} />
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}
