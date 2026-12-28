/**
 * "Shop Now" — ready-made outfits sold by the partner boutiques (design 03/04 in web/design/mobile-v2).
 * The catalogue comes from the API (GET /dresses, loaded by BoutiqueSync before the pages show);
 * until then it holds the sample dresses. Prices in ₹.
 */
import {
  APP_CONTENT,
  CATALOG,
  assetKey,
  type CatalogProduct,
  type DressOrderView,
  type DressView,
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
const toCategory = (c: (typeof APP_CONTENT.shopCategories)[number]): ShopCategory => ({
  id: c.id,
  name: c.name,
  // Bundled picture → the Shop's own tile; a photo the admin uploaded → as it is.
  image: c.image && assetKey(c.image) === null ? c.image : CATEGORY_IMAGE[c.id],
});
/** Every category with the admin's names (dresses keep theirs even when a tile is hidden). */
const ALL_SHOP_CATEGORIES: ShopCategory[] = APP_CONTENT.shopCategories.map(toCategory);
/** The tiles customers see — the admin's (App content → Shop categories), shown ones only. Updated in place. */
export const SHOP_CATEGORIES: ShopCategory[] = APP_CONTENT.shopCategories.filter(c => c.active).map(toCategory);

/** Called when the admin's content arrives (services/config/liveConfig.ts). */
export function syncShopCategories() {
  ALL_SHOP_CATEGORIES.splice(0, ALL_SHOP_CATEGORIES.length, ...APP_CONTENT.shopCategories.map(toCategory));
  SHOP_CATEGORIES.splice(0, SHOP_CATEGORIES.length, ...APP_CONTENT.shopCategories.filter(c => c.active).map(toCategory));
}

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

export type Product = Omit<CatalogProduct, 'photoKeys' | 'vendorPrice'> & {
  image: string;
  /** Photos for the product page (first = `image`). */
  photos: string[];
  /** Pieces left (0 = sold out). */
  stock: number;
};

/** A photo the API sends: "asset:product/<key>" is one of this app's sample photos, anything else a URL. */
export function dressPhoto(ref: string | null | undefined): string {
  if (!ref) return PHOTOS.catKurtis;
  const key = ref.startsWith('asset:product/') ? (ref.slice('asset:product/'.length) as ProductPhotoKey) : null;
  return key ? (PHOTOS[key] ?? PHOTOS.catKurtis) : ref;
}

/** The sample catalogue (contract/products.ts) with this app's photos. */
const sampleProducts = (): Product[] =>
  CATALOG.map(({ photoKeys, vendorPrice: _v, ...p }) => {
    const photos = photoKeys.map(k => PHOTOS[k]);
    return { ...p, image: photos[0], photos, stock: 10 };
  });

/** The dresses in the shop (one array, updated in place, so every page reads the latest). */
export const PRODUCTS: Product[] = sampleProducts();

const toProduct = (d: DressView): Product => {
  const photos = (d.photos.length ? d.photos : [null]).map(dressPhoto);
  return {
    id: d.id,
    name: d.name,
    price: d.price,
    mrp: d.mrp,
    categoryId: d.categoryId,
    boutiqueId: d.boutique.id,
    sizes: d.sizes,
    fabric: d.fabric,
    description: d.description,
    rating: d.rating,
    reviews: d.reviews,
    image: photos[0]!,
    photos,
    stock: d.stock,
  };
};

/** The API's dresses replace the catalogue (none when it couldn't be loaded). */
export function applyDresses(views: DressView[]) {
  PRODUCTS.splice(0, PRODUCTS.length, ...views.map(toProduct));
}

export const findProduct = (id: string | undefined) => PRODUCTS.find(p => p.id === id);
export const findShopCategory = (id: string | undefined) => ALL_SHOP_CATEGORIES.find(c => c.id === id);
export const productsIn = (categoryId?: string) => (categoryId ? PRODUCTS.filter(p => p.categoryId === categoryId) : PRODUCTS);

/** Shop orders: free delivery, no platform fee. Delivered in 3–5 days. */
export const SHOP_DELIVERY_NOTE = 'Free delivery in 3–5 days';

/** Seeded cart (design shows a bag badge of 2). */
export const SEED_CART: CartLine[] = [
  { productId: 'pink-embroidered-kurti', size: 'M', qty: 1 },
  { productId: 'blue-flared-western', size: 'S', qty: 1 },
];

export type CartLine = { productId: string; size: Size; qty: number };

/** One piece of a placed order, as it was bought (the dress may have changed or gone since). */
export type ShopOrderLine = { productId: string | null; name: string; image: string; size: Size; qty: number; price: number };

export type ShopOrder = {
  /** "SO2043" */
  id: string;
  lines: ShopOrderLine[];
  total: number;
  mrpTotal: number;
  address: string;
  paidWith: string;
  /** "Sat, 22 Nov · 6:40 PM" */
  placedOn: string;
  status: ShopOrderStatus | 'cancelled';
  /** When each step happened ("Sun, 23 Nov · 2:40 PM"). */
  stepOn: Partial<Record<ShopOrderStatus, string>>;
  cancelReason: string | null;
  refunded: number;
  /** She can still cancel it: placed, and no boutique has packed its part. */
  canCancel: boolean;
};

/** "Sat, 22 Nov · 6:40 PM" (India time). */
export function shopDateLabel(iso: string): string {
  const d = new Date(iso);
  const day = d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' });
  const time = d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }).toUpperCase();
  return `${day} · ${time}`;
}

/** A dress order from the API, as the pages show it. */
export function toShopOrder(o: DressOrderView): ShopOrder {
  const on = (iso: string | null) => (iso ? shopDateLabel(iso) : undefined);
  const placedOn = shopDateLabel(o.placedAt ?? o.createdAt);
  return {
    id: o.id,
    lines: o.lines.map(l => ({ productId: l.dressId, name: l.name, image: dressPhoto(l.photo), size: l.size, qty: l.qty, price: l.price })),
    total: o.total,
    mrpTotal: o.mrpTotal,
    address: o.address,
    paidWith: o.paidWith ?? 'Online',
    placedOn,
    status: o.status === 'unpaid' ? 'placed' : o.status,
    stepOn: { placed: placedOn, packed: on(o.packedAt), shipped: on(o.shippedAt), delivered: on(o.deliveredAt) },
    cancelReason: o.cancelReason,
    refunded: o.refunded,
    canCancel: o.status === 'placed' && o.lines.every(l => !l.packedAt),
  };
}
