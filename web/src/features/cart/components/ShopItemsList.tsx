import { Link } from 'react-router-dom';
import { inr, rs } from '../../../components/brand';
import { paths } from '../../../constants/routes';
import { findProduct, type CartLine } from '../../../data/shop';
import { brand, colors } from '../../../theme/tokens';

/** Compact item rows (checkout summary, order page): thumb · name · Size/Qty · price + struck MRP. */
export function ShopItemsList({ lines, label, thumb = 56 }: { lines: CartLine[]; label?: string; thumb?: number }) {
  return (
    <ul aria-label={label} style={{ listStyle: 'none', margin: 0, padding: 0 }}>
      {lines.map((l, idx) => {
        const p = findProduct(l.productId);
        if (!p) return null;
        return (
          <li key={`${l.productId}-${l.size}`} style={{ borderTop: idx ? `1px solid ${brand.divider}` : 'none' }}>
            <Link to={paths.product(p.id)} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 0', color: colors.text }}>
              <img
                src={p.image}
                alt=""
                loading="lazy"
                style={{
                  width: thumb,
                  height: Math.round(thumb * 1.22),
                  flex: `0 0 ${thumb}px`,
                  borderRadius: 12,
                  objectFit: 'cover',
                  objectPosition: 'top',
                  background: brand.productBg,
                }}
              />
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: 'block', fontSize: 15.5, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</span>
                <span style={{ display: 'block', fontSize: 13.5, color: colors.textMuted, marginTop: 3 }}>
                  Size {l.size} · Qty {l.qty}
                </span>
              </span>
              <span style={{ textAlign: 'right' }}>
                <span style={{ display: 'block', fontSize: 16, fontWeight: 700 }}>{rs(p.price * l.qty)}</span>
                <s style={{ display: 'block', fontSize: 13, color: colors.textMuted }}>{inr(p.mrp * l.qty)}</s>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
