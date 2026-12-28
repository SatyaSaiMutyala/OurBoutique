import { Link } from 'react-router-dom';
import { Icon } from '../../../components/common';
import { rs } from '../../../components/brand';
import { paths } from '../../../constants/routes';
import type { ShopOrder } from '../../../data/shop';
import { brand, colors } from '../../../theme/tokens';
import { plural } from '../shopUi';
import { ShopStatusPill } from './ShopStatusPill';

/** Account → My orders → Shop: one placed shop order, links to its order page. */
export function ShopOrderRow({ order, className }: { order: ShopOrder; className?: string }) {
  // Each line keeps what was bought (the dress may have changed or gone since).
  const products = order.lines.map((l, i) => ({ id: `${l.productId ?? 'gone'}-${l.size}-${i}`, name: l.name, image: l.image }));
  const pieces = order.lines.reduce((s, l) => s + l.qty, 0);
  const more = products.length - 1;
  return (
    <li className={className} style={{ borderBottom: `1px solid ${brand.divider}` }}>
      <Link
        to={paths.shopOrder(order.id)}
        aria-label={`Order #${order.id}, ${plural(pieces, 'item')}, ${rs(order.total)}`}
        style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '18px 22px', color: colors.text }}
      >
        <span aria-hidden style={{ display: 'flex', flex: '0 0 auto' }}>
          {products.slice(0, 3).map((p, i) => (
            <img
              key={p.id}
              src={p.image}
              alt=""
              loading="lazy"
              style={{
                width: 62,
                height: 74,
                marginLeft: i ? -22 : 0,
                borderRadius: 12,
                objectFit: 'cover',
                objectPosition: 'top',
                background: brand.productBg,
                border: `2px solid ${colors.white}`,
                boxShadow: brand.cardShadow,
              }}
            />
          ))}
        </span>
        <span style={{ flex: 1, minWidth: 0 }}>
          <span style={{ display: 'block', fontSize: 16.5, fontWeight: 700, color: brand.heading }}>
            #{order.id} · {plural(pieces, 'item')}
          </span>
          <span style={{ display: 'block', fontSize: 14.5, marginTop: 3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {products[0]?.name ?? 'Shop order'}
            {more > 0 ? ` + ${more} more` : ''}
          </span>
          <span style={{ display: 'block', fontSize: 13.5, color: colors.textMuted, marginTop: 3 }}>{order.placedOn}</span>
        </span>
        <ShopStatusPill status={order.status} />
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 17, fontWeight: 700, minWidth: 110, justifyContent: 'flex-end' }}>
          {rs(order.total)}
          <Icon name="chevronRight" size={20} color={brand.magenta} strokeWidth={2.2} />
        </span>
      </Link>
    </li>
  );
}
