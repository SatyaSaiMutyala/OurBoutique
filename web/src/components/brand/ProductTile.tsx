import { Link } from 'react-router-dom';
import { paths } from '../../constants/routes';
import { findBoutique } from '../../data/boutiques';
import { discountPct, type Product } from '../../data/shop';
import { inr, rs } from '../../mobile/components/brand/money';
import { brand } from '../../theme/tokens';

/** Desktop product card (design 04 "Shop by Category" tile, scaled up): photo · name · Rs. price · struck MRP · "by boutique". */
export function ProductTile({ product }: { product: Product }) {
  const boutique = findBoutique(product.boutiqueId);
  const off = discountPct(product);
  return (
    <Link
      to={paths.product(product.id)}
      className="card-h"
      aria-label={`${product.name}, ${rs(product.price)}`}
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        borderRadius: 18,
        overflow: 'hidden',
        background: brand.productBg,
        boxShadow: brand.cardShadow,
        color: '#1F1420',
      }}
    >
      {off > 0 && (
        <span
          style={{
            position: 'absolute',
            top: 12,
            left: 12,
            padding: '4px 10px',
            borderRadius: 999,
            background: brand.badge,
            color: '#fff',
            fontSize: 12.5,
            fontWeight: 700,
          }}
        >
          {off}% OFF
        </span>
      )}
      <img src={product.image} alt="" loading="lazy" style={{ width: '100%', aspectRatio: '4 / 3', objectFit: 'cover', display: 'block' }} />
      <div style={{ padding: '12px 14px 16px', textAlign: 'center' }}>
        <div style={{ fontSize: 16, lineHeight: 1.3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{product.name}</div>
        <div style={{ fontSize: 19, fontWeight: 700, marginTop: 6 }}>{rs(product.price)}</div>
        <div style={{ fontSize: 14, color: '#5B4A5C', marginTop: 2 }}>
          MRP: <s>{inr(product.mrp)}</s>
        </div>
        {boutique && <div style={{ fontSize: 14, color: '#5B4A5C', marginTop: 4 }}>by {boutique.name}</div>}
      </div>
    </Link>
  );
}
