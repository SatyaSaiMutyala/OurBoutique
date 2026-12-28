import { Link } from 'react-router-dom';
import { inr, rs } from '../../../components/brand';
import { paths } from '../../../constants/routes';
import { findProduct, type CartLine, type ShopOrderLine } from '../../../data/shop';
import { brand, colors } from '../../../theme/tokens';

/** Compact item rows (checkout summary, order page): thumb · name · Size/Qty · price + struck MRP. */
/** A bag line shows the dress as it is now; an order line shows what was bought (no MRP kept per piece). */
const shown = (l: CartLine | ShopOrderLine) => {
  const p = l.productId ? findProduct(l.productId) : undefined;
  if ('name' in l) return { id: p?.id, name: l.name, image: l.image, price: l.price, mrp: null };
  return p ? { id: p.id, name: p.name, image: p.image, price: p.price, mrp: p.mrp } : null;
};

export function ShopItemsList({ lines, label, thumb = 56 }: { lines: (CartLine | ShopOrderLine)[]; label?: string; thumb?: number }) {
  return (
    <ul aria-label={label} style={{ listStyle: 'none', margin: 0, padding: 0 }}>
      {lines.map((l, idx) => {
        const p = shown(l);
        if (!p) return null;
        const rowStyle = { display: 'flex', alignItems: 'center', gap: 14, padding: '12px 0', color: colors.text } as const;
        const inner = (
          <>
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
                {p.mrp !== null && <s style={{ display: 'block', fontSize: 13, color: colors.textMuted }}>{inr(p.mrp * l.qty)}</s>}
              </span>
          </>
        );
        return (
          <li key={`${l.productId ?? 'gone'}-${l.size}-${idx}`} style={{ borderTop: idx ? `1px solid ${brand.divider}` : 'none' }}>
            {p.id ? (
              <Link to={paths.product(p.id)} style={rowStyle}>
                {inner}
              </Link>
            ) : (
              <span style={rowStyle}>{inner}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
