import type { CSSProperties } from 'react';
import { SHOP_ORDER_STEPS, type ShopOrderStatus } from '../../data/shop';
import { brand, colors, fonts } from '../../theme/tokens';
import type { Address } from '../../types/models';

/** "Home — Flat 302, Pearl Plaza, …, Hyderabad 500033" — stored on the shop order (same as the phone checkout). */
export const addressText = (a: Address) => `${a.label} — ${a.line1}, ${a.area}, ${a.city} ${a.pincode}`;

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** Lavender card of the redesign (1px card border, 18px radius, soft shadow). */
export const lavenderCard: CSSProperties = {
  background: brand.lavenderCard,
  border: `1px solid ${brand.cardBorder}`,
  borderRadius: 18,
  boxShadow: brand.cardShadow,
};

/** White card with the same border/shadow. */
export const whiteCard: CSSProperties = {
  background: colors.white,
  border: `1px solid ${brand.cardBorder}`,
  borderRadius: 18,
  boxShadow: brand.cardShadow,
};

/** Bold serif heading in plum-heading. */
export const serifHeading = (size: number): CSSProperties => ({
  margin: 0,
  fontFamily: fonts.heading,
  fontWeight: 700,
  fontSize: size,
  lineHeight: 1.25,
  color: brand.heading,
});

/** Square tinted icon tile. */
export const iconTile = (bg: string, size = 46): CSSProperties => ({
  width: size,
  height: size,
  flex: `0 0 ${size}px`,
  borderRadius: 14,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: bg,
});

export const shopStatusLabel = (s: ShopOrderStatus | 'cancelled') => (s === 'placed' ? 'Placed' : s === 'cancelled' ? 'Cancelled' : (SHOP_ORDER_STEPS.find(x => x.status === s)?.label ?? s));
