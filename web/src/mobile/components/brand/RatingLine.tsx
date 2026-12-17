import { Icon } from '../../../components/common';
import { app } from '../../theme';

/** "★ 4.8 (1.2k reviews)". */
export function RatingLine({ rating, reviews, size = 15 }: { rating: number; reviews: string; size?: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontFamily: app.fonts.sans, fontSize: size, color: app.brand.text }}>
      <Icon name="star" size={size + 3} color={app.brand.star} fill={app.brand.star} strokeWidth={1.2} />
      <span style={{ fontWeight: 700 }}>{rating.toFixed(1)}</span>
      <span style={{ color: app.brand.textMuted }}>({reviews} reviews)</span>
    </div>
  );
}

/** "📍 Jubilee Hills, Hyderabad". */
export function LocationLine({ children, size = 14.5 }: { children: string; size?: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontFamily: app.fonts.sans, fontSize: size, color: app.brand.text }}>
      <Icon name="mapPin" size={size + 2} color={app.brand.magenta} fill={app.brand.magenta} strokeWidth={1.2} />
      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{children}</span>
    </div>
  );
}
