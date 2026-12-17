import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../../../../components/common';
import { paths } from '../../../../constants/routes';
import { findBoutique } from '../../../../data/boutiques';
import { discountPct } from '../../../../data/shop';
import type { CartItem } from '../../../../store';
import { MAX_QTY } from '../../../../store/shopState';
import { inr, rs } from '../../../components/brand';
import { app } from '../../../theme';

type Props = {
  item: CartItem;
  onQty: (qty: number) => void;
  onRemove: () => void;
  className?: string;
};

const stepBtn = (disabled: boolean): CSSProperties => ({
  width: 32,
  height: 32,
  border: 'none',
  background: 'transparent',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: disabled ? 'default' : 'pointer',
  opacity: disabled ? 0.35 : 1,
  padding: 0,
});

/** One bag line: photo · name · boutique · size · price/MRP/% off · qty stepper · Remove. */
export function CartLineCard({ item, onQty, onRemove, className }: Props) {
  const { product, size, qty } = item;
  const boutique = findBoutique(product.boutiqueId);
  const off = discountPct(product);
  return (
    <li
      className={className}
      aria-label={`${product.name}, size ${size}`}
      style={{
        display: 'flex',
        gap: 12,
        padding: 10,
        borderRadius: 16,
        background: '#fff',
        border: `1px solid ${app.brand.cardBorder}`,
        boxShadow: app.brand.cardShadow,
      }}
    >
      <Link
        to={paths.product(product.id)}
        aria-label={`View ${product.name}`}
        style={{ flex: '0 0 92px', borderRadius: 12, overflow: 'hidden', background: app.brand.productBg, display: 'block' }}
      >
        <img src={product.image} alt="" loading="lazy" style={{ width: 92, height: 116, objectFit: 'cover', objectPosition: 'top', display: 'block' }} />
      </Link>
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', fontFamily: app.fonts.sans, color: app.brand.text }}>
        <div style={{ fontSize: 15, fontWeight: 600, lineHeight: 1.25, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {product.name}
        </div>
        {boutique && <div style={{ fontSize: 12.5, color: app.brand.textMuted, marginTop: 2 }}>by {boutique.name}</div>}
        <div style={{ marginTop: 6 }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              height: 22,
              padding: '0 9px',
              borderRadius: 999,
              background: app.brand.tagBg,
              color: app.brand.tagText,
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            Size: {size}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', columnGap: 7, marginTop: 6 }}>
          <span style={{ fontSize: 16, fontWeight: 700 }}>{rs(product.price * qty)}</span>
          <s style={{ fontSize: 12.5, color: app.brand.textMuted }}>{inr(product.mrp * qty)}</s>
          {off > 0 && <span style={{ fontSize: 12.5, fontWeight: 700, color: app.colors.success }}>{off}% off</span>}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8, gap: 8 }}>
          <div
            role="group"
            aria-label={`Quantity of ${product.name}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              borderRadius: 999,
              border: `1.5px solid ${app.colors.borderStrong}`,
              background: app.brand.lavenderCard,
            }}
          >
            <button type="button" aria-label={`Decrease quantity of ${product.name}`} disabled={qty <= 1} onClick={() => onQty(qty - 1)} className="press" style={stepBtn(qty <= 1)}>
              <Icon name="minus" size={16} color={app.brand.plum} strokeWidth={2.4} />
            </button>
            <output aria-live="polite" aria-label={`Quantity ${qty}`} style={{ minWidth: 22, textAlign: 'center', fontSize: 14.5, fontWeight: 700 }}>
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
              <Icon name="plus" size={16} color={app.brand.plum} strokeWidth={2.4} />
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
              gap: 4,
              padding: '6px 2px',
              color: app.brand.magenta,
              fontFamily: app.fonts.sans,
              fontSize: 13.5,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <Icon name="close" size={15} color={app.brand.magenta} strokeWidth={2.2} />
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}
