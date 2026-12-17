import { Link } from 'react-router-dom';
import { paths } from '../../../constants/routes';
import { findBoutique } from '../../../data/boutiques';
import type { Product } from '../../../data/shop';
import { app } from '../../theme';
import { inr, rs } from './money';


/** Product tile of "Shop by Category" (design 04): photo · name · Rs. price · struck MRP · "by <boutique>". */
export function ProductCard({ product, className }: { product: Product; className?: string }) {
  const boutique = findBoutique(product.boutiqueId);
  return (
    <Link
      to={paths.product(product.id)}
      className={`press ${className ?? ''}`}
      aria-label={`${product.name}, ${rs(product.price)}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 16,
        overflow: 'hidden',
        background: app.brand.productBg,
        boxShadow: app.brand.cardShadow,
        textDecoration: 'none',
        color: app.brand.text,
      }}
    >
      <img src={product.image} alt="" loading="lazy" style={{ width: '100%', aspectRatio: '334 / 200', objectFit: 'cover', display: 'block' }} />
      <div style={{ padding: '8px 8px 12px', textAlign: 'center', fontFamily: app.fonts.sans }}>
        <div style={{ fontSize: 14.5, lineHeight: 1.25, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{product.name}</div>
        <div style={{ fontSize: 16.5, fontWeight: 700, marginTop: 4 }}>{rs(product.price)}</div>
        <div style={{ fontSize: 13, color: app.brand.textMuted, marginTop: 2 }}>
          MRP: <s>{inr(product.mrp)}</s>
        </div>
        {boutique && <div style={{ fontSize: 13, color: app.brand.textMuted, marginTop: 3 }}>by {boutique.name}</div>}
      </div>
    </Link>
  );
}
