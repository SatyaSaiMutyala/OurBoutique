import { Link } from 'react-router-dom';
import { Icon } from '../../../../components/common';
import { paths } from '../../../../constants/routes';
import type { ShopOrder } from '../../../../data/shop';
import { rs } from '../../../components/brand';
import { app } from '../../../theme';
import { ShopStatusPill } from './ShopStatusPill';

/** Shop order summary row (used by Account → Orders "Shop" tab). Owned by the shop screens. */
export function ShopOrderCard({ order }: { order: ShopOrder }) {
  // Each line keeps what was bought (the dress may have changed or gone since).
  const products = order.lines.map((l, i) => ({ id: `${l.productId ?? 'gone'}-${l.size}-${i}`, name: l.name, image: l.image }));
  const pieces = order.lines.reduce((s, l) => s + l.qty, 0);
  const thumbs = products.slice(0, 2);
  const firstName = products[0]?.name ?? 'Shop order';
  const more = products.length - 1;

  return (
    <Link
      to={paths.shopOrder(order.id)}
      className="press"
      aria-label={`Order #${order.id}, ${pieces} item${pieces === 1 ? '' : 's'}, ${rs(order.total)}`}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: 12,
        borderRadius: 16,
        background: app.brand.lavenderCard,
        border: `1px solid ${app.brand.cardBorder}`,
        boxShadow: app.brand.cardShadow,
        textDecoration: 'none',
        color: app.brand.text,
        fontFamily: app.fonts.sans,
      }}
    >
      <span aria-hidden style={{ position: 'relative', width: thumbs.length > 1 ? 72 : 56, height: 70, flex: `0 0 ${thumbs.length > 1 ? 72 : 56}px` }}>
        {thumbs.map((p, i) => (
          <img
            key={p.id}
            src={p.image}
            alt=""
            loading="lazy"
            style={{
              position: 'absolute',
              top: i ? 6 : 0,
              left: i ? 18 : 0,
              width: 54,
              height: i ? 64 : 70,
              objectFit: 'cover',
              objectPosition: 'top',
              borderRadius: 10,
              background: app.brand.productBg,
              border: '2px solid #fff',
              boxShadow: app.brand.cardShadow,
              zIndex: thumbs.length - i,
            }}
          />
        ))}
      </span>
      <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <span style={{ fontSize: 14.5, fontWeight: 700, color: app.brand.heading }}>
            #{order.id} · {pieces} item{pieces === 1 ? '' : 's'}
          </span>
          <ShopStatusPill status={order.status} />
        </span>
        <span style={{ fontSize: 13.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {firstName}
          {more > 0 ? ` + ${more} more` : ''}
        </span>
        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <span style={{ fontSize: 12.5, color: app.brand.textMuted }}>{order.placedOn}</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2, fontSize: 15, fontWeight: 700 }}>
            {rs(order.total)}
            <Icon name="chevronRight" size={18} color={app.brand.magenta} strokeWidth={2.2} />
          </span>
        </span>
      </span>
    </Link>
  );
}
