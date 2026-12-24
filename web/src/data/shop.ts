/**
 * "Shop Now" — ready-made outfits sold by the partner boutiques (design 03/04 in web/design/mobile-v2).
 * Dummy catalogue until the backend exists. Prices in ₹.
 */
import {
  CATALOG,
  SHOP_CATEGORY_IDS,
  SHOP_CATEGORY_NAMES,
  type CatalogProduct,
  type ProductPhotoKey,
  type ShopCategoryId,
  type ShopOrderStatus,
  type Size,
} from '../contract';
import pPinkKurti from '../assets/images/v2/p-pink-kurti.jpg';
import pGreenSalwar from '../assets/images/v2/p-green-salwar.jpg';
import pMaroonLehenga from '../assets/images/v2/p-maroon-lehenga.jpg';
import pBlueWestern from '../assets/images/v2/p-blue-western.jpg';
import pFloralKurti from '../assets/images/v2/p-floral-kurti.jpg';
import pTealSalwar from '../assets/images/v2/p-teal-salwar.jpg';
import catBlouses from '../assets/images/v2/cat-blouses.jpg';
import catGowns from '../assets/images/v2/cat-gowns.jpg';
import catLehengas from '../assets/images/v2/cat-lehengas.jpg';
import catWestern from '../assets/images/v2/cat-western.jpg';
import catKurtis from '../assets/images/v2/cat-kurtis.jpg';
import catSalwar from '../assets/images/v2/cat-salwar.jpg';

export { discountPct, SHOP_ORDER_STEPS, SIZES } from '../contract';
export type { ShopCategoryId, ShopOrderStatus, Size } from '../contract';

export type ShopCategory = { id: ShopCategoryId; name: string; image: string };

/** "Shop by Category" tiles, in design order (first four are on the Shop home). */
const CATEGORY_IMAGE: Record<ShopCategoryId, string> = {
  kurtis: catKurtis,
  'salwar-suits': catSalwar,
  lehengas: catLehengas,
  'western-dresses': catWestern,
  gowns: catGowns,
};
export const SHOP_CATEGORIES: ShopCategory[] = SHOP_CATEGORY_IDS.map(id => ({ id, name: SHOP_CATEGORY_NAMES[id], image: CATEGORY_IMAGE[id] }));

const PHOTOS: Record<ProductPhotoKey, string> = {
  pinkKurti: pPinkKurti,
  greenSalwar: pGreenSalwar,
  maroonLehenga: pMaroonLehenga,
  blueWestern: pBlueWestern,
  floralKurti: pFloralKurti,
  tealSalwar: pTealSalwar,
  catBlouses,
  catKurtis,
  catLehengas,
  catGowns,
  catSalwar,
  catWestern,
};

export type Product = Omit<CatalogProduct, 'photoKeys'> & {
  image: string;
  /** Photos for the product page (first = `image`). */
  photos: string[];
};

/** The shared catalogue (contract/products.ts) with this app's photos. */
export const PRODUCTS: Product[] = CATALOG.map(({ photoKeys, ...p }) => {
  const photos = photoKeys.map(k => PHOTOS[k]);
  return { ...p, image: photos[0], photos };
});

export const findProduct = (id: string | undefined) => PRODUCTS.find(p => p.id === id);
export const findShopCategory = (id: string | undefined) => SHOP_CATEGORIES.find(c => c.id === id);
export const productsIn = (categoryId?: string) => (categoryId ? PRODUCTS.filter(p => p.categoryId === categoryId) : PRODUCTS);

/** Shop orders: free delivery, no platform fee. Delivered in 3–5 days. */
export const SHOP_DELIVERY_NOTE = 'Free delivery in 3–5 days';

/** Seeded cart (design shows a bag badge of 2). */
export const SEED_CART: CartLine[] = [
  { productId: 'pink-embroidered-kurti', size: 'M', qty: 1 },
  { productId: 'blue-flared-western', size: 'S', qty: 1 },
];

export type CartLine = { productId: string; size: Size; qty: number };

export type ShopOrder = {
  /** "SO2041" */
  id: string;
  lines: CartLine[];
  total: number;
  mrpTotal: number;
  address: string;
  paidWith: string;
  placedOn: string;
  status: ShopOrderStatus;
};

export const NEXT_SHOP_ORDER_NUMBER = 2041;

/** A past, delivered dress order so "My Orders → Shop" has history in the demo. */
export const SEED_SHOP_ORDERS: ShopOrder[] = [
  {
    id: 'SO2038',
    lines: [
      { productId: 'green-embroidered-salwar', size: 'M', qty: 1 },
      { productId: 'floral-print-kurti', size: 'M', qty: 1 },
    ],
    total: 1299 + 899,
    mrpTotal: 2599 + 1799,
    address: 'Home — Flat 302, Pearl Plaza, Road No. 36, Jubilee Hills, Hyderabad 500033',
    paidWith: 'PhonePe UPI',
    placedOn: 'Sat, 22 Nov · 6:40 PM',
    status: 'delivered',
  },
];
