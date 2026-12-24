/**
 * "Shop Now" — ready-made outfits sold by the partner boutiques. The catalogue is shared by the
 * customer app, the website and the partner app (contract/products.ts); this file adds the photos.
 */
import type { ImageSourcePropType } from 'react-native';
import { images } from '../assets/images';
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

const { categories: cat, products: pic } = images.v2;

export type ShopCategory = { id: ShopCategoryId; name: string; image: ImageSourcePropType };

const CATEGORY_IMAGE: Record<ShopCategoryId, ImageSourcePropType> = {
  kurtis: cat.kurtis,
  'salwar-suits': cat.salwar,
  lehengas: cat.lehengas,
  'western-dresses': cat.western,
  gowns: cat.gowns,
};

/** "Shop by Category" tiles, in design order (first four are on the Shop tab). */
export const shopCategories: ShopCategory[] = SHOP_CATEGORY_IDS.map(id => ({ id, name: SHOP_CATEGORY_NAMES[id], image: CATEGORY_IMAGE[id] }));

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

export type Product = Omit<CatalogProduct, 'photoKeys'> & {
  image: ImageSourcePropType;
  /** Photos for the product page (first = `image`). */
  photos: ImageSourcePropType[];
};

export const products: Product[] = CATALOG.map(({ photoKeys, ...p }) => {
  const photos = photoKeys.map(k => PHOTOS[k]);
  return { ...p, image: photos[0], photos };
});

export const findProduct = (id: string | undefined) => products.find(p => p.id === id);
export const findShopCategory = (id: string | undefined) => shopCategories.find(c => c.id === id);
export const productsIn = (categoryId?: string) => (categoryId ? products.filter(p => p.categoryId === categoryId) : products);

export const SHOP_DELIVERY_NOTE = 'Free delivery in 3–5 days';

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

/** Seeded bag (the design shows a badge of 2). */
export const seedCart: CartLine[] = [
  { productId: 'pink-embroidered-kurti', size: 'M', qty: 1 },
  { productId: 'blue-flared-western', size: 'S', qty: 1 },
];

export const NEXT_SHOP_ORDER_NUMBER = 2041;

/** A past, delivered dress order so "My orders → Shop" has history in the demo. */
export const seedShopOrders: ShopOrder[] = [
  {
    id: 'SO2038',
    lines: [
      { productId: 'green-embroidered-salwar', size: 'M', qty: 1 },
      { productId: 'floral-print-kurti', size: 'M', qty: 1 },
    ],
    total: 1299 + 899,
    mrpTotal: 2599 + 1799,
    address: 'Home — Flat 402, Pearl Plaza, Road No. 36, Jubilee Hills, Hyderabad 500033',
    paidWith: 'PhonePe UPI',
    placedOn: 'Sat, 22 Nov · 6:40 PM',
    status: 'delivered',
  },
];
