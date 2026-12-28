/**
 * "Shop Now" — ready-made outfits sold by the partner boutiques. The catalogue comes from the API
 * (GET /dresses, loaded with the boutiques by BoutiqueSync while the splash shows); until then it holds
 * the sample dresses (contract/products.ts). This file adds the photos.
 */
import type { ImageSourcePropType } from 'react-native';
import { images } from '../assets/images';
import {
  APP_CONTENT,
  assetKey,
  CATALOG,
  type ContentShopCategory,
  type CatalogProduct,
  type DressOrderView,
  type DressView,
  type ProductPhotoKey,
  type ShopCategoryId,
  type ShopOrderStatus,
  type Size,
} from '../contract';

const { categories: cat, products: pic } = images.v2;

export type ShopCategory = { id: ShopCategoryId; name: string; image: ImageSourcePropType };

const CATEGORY_IMAGE: Record<ShopCategoryId, ImageSourcePropType> = {
  kurtis: cat.kurtis,
  'salwar-suits': cat.salwar,
  lehengas: cat.lehengas,
  'western-dresses': cat.western,
  gowns: cat.gowns,
};

const toCategory = (c: ContentShopCategory): ShopCategory => ({
  id: c.id,
  name: c.name,
  // Bundled picture → the Shop's own tile; a photo the admin uploaded → as it is.
  image: c.image && assetKey(c.image) === null ? { uri: c.image } : CATEGORY_IMAGE[c.id],
});
/** Every category with the admin's names (dresses keep theirs even when a tile is hidden). */
const allShopCategories: ShopCategory[] = APP_CONTENT.shopCategories.map(toCategory);
/** "Shop by Category" tiles — the admin's (App content → Shop categories), shown ones only. Updated in place. */
export const shopCategories: ShopCategory[] = APP_CONTENT.shopCategories.filter(c => c.active).map(toCategory);

/** Called when the admin's content arrives (services/config/liveConfig.ts). */
export function syncShopCategories() {
  allShopCategories.splice(0, allShopCategories.length, ...APP_CONTENT.shopCategories.map(toCategory));
  shopCategories.splice(0, shopCategories.length, ...APP_CONTENT.shopCategories.filter(c => c.active).map(toCategory));
}

const PHOTOS: Record<ProductPhotoKey, ImageSourcePropType> = {
  pinkKurti: pic.pinkKurti,
  greenSalwar: pic.greenSalwar,
  maroonLehenga: pic.maroonLehenga,
  blueWestern: pic.blueWestern,
  floralKurti: pic.floralKurti,
  tealSalwar: pic.tealSalwar,
  catBlouses: cat.blouses,
  catKurtis: cat.kurtis,
  catLehengas: cat.lehengas,
  catGowns: cat.gowns,
  catSalwar: cat.salwar,
  catWestern: cat.western,
};

export type Product = Omit<CatalogProduct, 'photoKeys' | 'vendorPrice'> & {
  image: ImageSourcePropType;
  /** Photos for the product page (first = `image`). */
  photos: ImageSourcePropType[];
  /** Pieces left (0 = sold out). */
  stock: number;
};

/** A photo the API sends: "asset:product/<key>" is one of the app's sample photos, anything else a URL. */
export function dressPhoto(ref: string | null | undefined): ImageSourcePropType {
  if (!ref) return PHOTOS.catKurtis;
  if (ref.startsWith('asset:product/')) return PHOTOS[ref.slice('asset:product/'.length) as ProductPhotoKey] ?? PHOTOS.catKurtis;
  return { uri: ref };
}

/** The dresses in the shop (one array, updated in place: read it at use time). */
export const products: Product[] = CATALOG.map(({ photoKeys, vendorPrice: _v, ...p }) => {
  const photos = photoKeys.map(k => PHOTOS[k]);
  return { ...p, image: photos[0], photos, stock: 10 };
});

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

/** The API's dresses replace the catalogue (none when they couldn't be loaded). */
export function applyDresses(views: DressView[]) {
  products.splice(0, products.length, ...views.map(toProduct));
}

export const findProduct = (id: string | undefined) => products.find(p => p.id === id);
export const findShopCategory = (id: string | undefined) => allShopCategories.find(c => c.id === id);
export const productsIn = (categoryId?: string) => (categoryId ? products.filter(p => p.categoryId === categoryId) : products);

export const SHOP_DELIVERY_NOTE = 'Free delivery in 3–5 days';

export type CartLine = { productId: string; size: Size; qty: number };

/** One piece of a placed order, as it was bought (the dress may have changed or gone since). */
export type ShopOrderLine = { productId: string | null; name: string; image: ImageSourcePropType; size: Size; qty: number; price: number };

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
  /** When each step happened. */
  stepOn: Partial<Record<ShopOrderStatus, string>>;
  cancelReason: string | null;
  refunded: number;
  /** She can still cancel it: placed, and no boutique has packed its part. */
  canCancel: boolean;
};

/** Seeded bag (the design shows a badge of 2). */
export const seedCart: CartLine[] = [
  { productId: 'pink-embroidered-kurti', size: 'M', qty: 1 },
  { productId: 'blue-flared-western', size: 'S', qty: 1 },
];

/** "Sat, 22 Nov · 6:40 PM" (India time). */
export function shopDateLabel(iso: string): string {
  const d = new Date(iso);
  const day = d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' });
  const time = d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }).toUpperCase();
  return `${day} · ${time}`;
}

/** A dress order from the API, as the screens show it. */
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
