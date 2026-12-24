/* GENERATED from shared/contract — do not edit here. Run `node scripts/sync-contract.mjs`. */
/**
 * READY-MADE PRODUCTS ("Shop Now") — shared by customer web, customer app and partner app.
 *
 * A boutique uploads its own finished dresses in the partner app; customers buy them from
 * "Shop Now" and OUR delivery partner collects the parcel from the boutique and delivers it.
 *
 *   placed     customer paid                          → boutique must pack
 *   packed     boutique packed it, pickup requested    → our delivery partner collects
 *   shipped    collected by our delivery partner       → on the way
 *   delivered  handed to the customer                  → boutique is paid
 *
 * The boutique sets ITS price; customers see that price plus the boutique's dress commission, which the
 * admin sets per boutique (`DRESS_COMMISSION_PCT`): ₹600 + 15% → customers pay ₹690, the boutique gets ₹600.
 * Free delivery, no platform fee.
 */
import { dressCommissionPctOf } from './settings';

export type ShopCategoryId = 'kurtis' | 'salwar-suits' | 'lehengas' | 'western-dresses' | 'gowns';

export const SHOP_CATEGORY_NAMES: Record<ShopCategoryId, string> = {
  kurtis: 'Kurtis',
  'salwar-suits': 'Salwar Suits',
  lehengas: 'Lehengas',
  'western-dresses': 'Western Dresses',
  gowns: 'Long Gowns',
};
export const SHOP_CATEGORY_IDS = Object.keys(SHOP_CATEGORY_NAMES) as ShopCategoryId[];

export const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'] as const;
export type Size = (typeof SIZES)[number];

/** Bundled demo photos; every app maps the key to its own asset. */
export type ProductPhotoKey =
  | 'pinkKurti'
  | 'greenSalwar'
  | 'maroonLehenga'
  | 'blueWestern'
  | 'floralKurti'
  | 'tealSalwar'
  | 'catBlouses'
  | 'catKurtis'
  | 'catLehengas'
  | 'catGowns'
  | 'catSalwar'
  | 'catWestern';

export type CatalogProduct = {
  id: string;
  name: string;
  /** What customers pay: `vendorPrice` + the boutique's dress commission. */
  price: number;
  /** The boutique's own price (what it receives). */
  vendorPrice: number;
  mrp: number;
  categoryId: ShopCategoryId;
  /** Selling boutique (same partners as tailoring). */
  boutiqueId: string;
  photoKeys: ProductPhotoKey[];
  sizes: Size[];
  fabric: string;
  description: string;
  rating: number;
  reviews: number;
};

const P = (p: Omit<CatalogProduct, 'sizes' | 'price'> & { sizes?: Size[] }): CatalogProduct => ({
  sizes: ['S', 'M', 'L', 'XL'],
  ...p,
  price: dressPrice(p.vendorPrice, dressCommissionPctOf(p.boutiqueId)),
});

/** Design order first (6 products of "Shop by Category"), then the rest of the demo catalogue. */
export const CATALOG: CatalogProduct[] = [
  P({ id: 'pink-embroidered-kurti', name: 'Pink Embroidered Kurti', vendorPrice: 695, mrp: 1599, categoryId: 'kurtis', boutiqueId: 'sri-vani', photoKeys: ['pinkKurti', 'catKurtis'], fabric: 'Cotton silk', description: 'Straight-cut kurti with tone-on-tone thread embroidery on the yoke and sleeves. Hand-finished by Sri Vani Boutique.', rating: 4.6, reviews: 214 }),
  P({ id: 'green-embroidered-salwar', name: 'Green Embroidered Salwar Suit', vendorPrice: 1130, mrp: 2599, categoryId: 'salwar-suits', boutiqueId: 'manju-fashion-hub', photoKeys: ['greenSalwar', 'catSalwar'], fabric: 'Chanderi', description: 'Three-piece suit with zari-embroidered kurta, straight pants and an organza dupatta.', rating: 4.5, reviews: 168 }),
  P({ id: 'maroon-embroidered-lehenga', name: 'Maroon Embroidered Lehenga', vendorPrice: 2231, mrp: 4999, categoryId: 'lehengas', boutiqueId: 'lakshmi-tailors', photoKeys: ['maroonLehenga', 'catLehengas'], fabric: 'Georgette', description: 'Flared lehenga with gold motif embroidery, matching choli and a net dupatta with lace border.', rating: 4.7, reviews: 96 }),
  P({ id: 'blue-flared-western', name: 'Blue Flared Western Dress', vendorPrice: 1390, mrp: 2999, categoryId: 'western-dresses', boutiqueId: 'trendy-stitches', photoKeys: ['blueWestern', 'catWestern'], fabric: 'Satin', description: 'Halter-neck fit-and-flare dress with a pleated skirt. Perfect for parties and receptions.', rating: 4.4, reviews: 131 }),
  P({ id: 'floral-print-kurti', name: 'Floral Print Cotton Kurti', vendorPrice: 782, mrp: 1799, categoryId: 'kurtis', boutiqueId: 'ritu-designer-studio', photoKeys: ['floralKurti'], fabric: 'Pure cotton', description: 'Breathable everyday kurti with a soft floral print and contrast dupatta.', rating: 4.3, reviews: 88 }),
  P({ id: 'teal-embroidered-salwar', name: 'Teal Embroidered Salwar Suit', vendorPrice: 1564, mrp: 3599, categoryId: 'salwar-suits', boutiqueId: 'elegant-trends', photoKeys: ['tealSalwar'], fabric: 'Rayon blend', description: 'Jacket-style suit with mirror and thread work, palazzo pants and a printed dupatta.', rating: 4.6, reviews: 142 }),
  P({ id: 'black-embroidered-kurti', name: 'Black Floral Embroidered Kurti', vendorPrice: 956, mrp: 2199, categoryId: 'kurtis', boutiqueId: 'sri-vani', photoKeys: ['catBlouses'], fabric: 'Rayon', description: 'Black A-line kurti with white floral embroidery on the front panel.', rating: 4.5, reviews: 77 }),
  P({ id: 'navy-off-shoulder-gown', name: 'Navy Off-Shoulder Gown', vendorPrice: 1912, mrp: 4399, categoryId: 'gowns', boutiqueId: 'elegant-trends', photoKeys: ['catGowns'], fabric: 'Satin', description: 'Floor-length off-shoulder gown with a sweetheart neckline and soft pleats.', rating: 4.8, reviews: 63 }),
  P({ id: 'royal-blue-skater', name: 'Royal Blue Skater Dress', vendorPrice: 1217, mrp: 2799, categoryId: 'western-dresses', boutiqueId: 'trendy-stitches', photoKeys: ['catWestern'], fabric: 'Crepe', description: 'Sleeveless skater dress with a fitted bodice and twirl-ready skirt.', rating: 4.2, reviews: 54 }),
  P({ id: 'red-bridal-lehenga', name: 'Red Bridal Lehenga', vendorPrice: 3043, mrp: 6999, categoryId: 'lehengas', boutiqueId: 'manju-fashion-hub', photoKeys: ['catLehengas'], fabric: 'Velvet & net', description: 'Bridal lehenga with heavy zardozi work, can-can skirt and double dupatta.', rating: 4.9, reviews: 41 }),
];

export type ShopOrderStatus = 'placed' | 'packed' | 'shipped' | 'delivered';

/** Customer-facing steps, in order. */
export const SHOP_ORDER_STEPS: { status: ShopOrderStatus; label: string }[] = [
  { status: 'placed', label: 'Order placed' },
  { status: 'packed', label: 'Packed by boutique' },
  { status: 'shipped', label: 'Shipped' },
  { status: 'delivered', label: 'Delivered' },
];

/** The only allowed next status (delivered is final). */
export const nextShopStatus = (status: ShopOrderStatus): ShopOrderStatus | null => {
  const i = SHOP_ORDER_STEPS.findIndex(s => s.status === status);
  return SHOP_ORDER_STEPS[i + 1]?.status ?? null;
};

/** Update the customer gets when their dress order reaches this status. */
export function shopOrderUpdate(id: string, status: ShopOrderStatus): string {
  switch (status) {
    case 'placed':
      return `Order #${id} placed`;
    case 'packed':
      return `Order #${id} is packed — our delivery partner is picking it up`;
    case 'shipped':
      return `Order #${id} is on the way to you`;
    case 'delivered':
      return `Order #${id} delivered`;
  }
}

/** DEMO ONLY (until the backend pushes the boutique's updates): time between two dress-order steps. */
export const DEMO_SHOP_STEP_MS = 8000;

export const discountPct = (p: { price: number; mrp: number }) => (p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0);

/** Customer price of a dress: the boutique's price + the commission % on top (₹600 at 15% → ₹690). */
export function dressPrice(vendorPrice: number, commissionPct: number) {
  return vendorPrice + Math.round((vendorPrice * commissionPct) / 100);
}

/** Our commission on one dress. */
export const dressCommission = (vendorPrice: number, commissionPct: number) => dressPrice(vendorPrice, commissionPct) - vendorPrice;

/** What the boutique receives for a sale: its own price × quantity (the commission was added on top). */
export const shopEarning = (vendorPrice: number, qty = 1) => vendorPrice * qty;

/** Limits of the partner app's product form. */
export const PRODUCT_LIMITS = { photos: 5, nameMin: 3, nameMax: 60, priceMin: 99, priceMax: 99999, stockMax: 999 } as const;
