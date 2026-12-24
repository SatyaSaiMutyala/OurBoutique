import type { ImageSourcePropType } from 'react-native';
import { images } from '../assets/images';
import { CATALOG, dressCommissionPctOf, dressPrice, type ProductPhotoKey } from '../contract';
import type { ProductOrder, VendorProduct } from '../types/models';

/** This partner's boutique id in the shared catalogue. */
export const BOUTIQUE_ID = 'sri-vani';

/** Commission % the admin set for this boutique's dresses; customers pay your price + this. */
export const DRESS_COMMISSION_PCT = dressCommissionPctOf(BOUTIQUE_ID);

/** What customers pay for one piece (your price + the commission), e.g. ₹600 → ₹690. */
export const customerPriceOf = (yourPrice: number) => dressPrice(yourPrice, DRESS_COMMISSION_PCT);

const PHOTOS: Partial<Record<ProductPhotoKey, ImageSourcePropType>> = images.products;

/** Pieces left of each sample dress. */
const STOCK: Record<string, number> = { 'pink-embroidered-kurti': 12, 'black-embroidered-kurti': 6 };

/** The partner's own dresses — exactly the ones the customer website and app sell for this boutique. */
export const seedProducts: VendorProduct[] = CATALOG.filter(p => p.boutiqueId === BOUTIQUE_ID).map(p => ({
  id: p.id,
  name: p.name,
  categoryId: p.categoryId,
  price: p.vendorPrice,
  mrp: p.mrp,
  photos: p.photoKeys.flatMap(key => PHOTOS[key] ?? []),
  sizes: p.sizes,
  stock: STOCK[p.id] ?? 5,
  fabric: p.fabric,
  description: p.description,
  live: true,
}));

const orderOf = (productId: string, order: Omit<ProductOrder, 'productId' | 'productName' | 'photo' | 'unitPrice' | 'total'>): ProductOrder => {
  const product = seedProducts.find(p => p.id === productId) ?? seedProducts[0];
  return {
    ...order,
    productId: product.id,
    productName: product.name,
    photo: product.photos[0],
    unitPrice: product.price,
    total: customerPriceOf(product.price) * order.qty,
  };
};

/** Sample dress orders: one waiting to be packed, one already delivered. */
export const seedProductOrders: ProductOrder[] = [
  orderOf('pink-embroidered-kurti', {
    id: 'SO2036',
    size: 'M',
    qty: 1,
    customer: { name: 'Sneha Reddy', area: 'Banjara Hills' },
    placedOn: 'Wed, 3 Dec · 9:10 AM',
    status: 'placed',
  }),
  orderOf('black-embroidered-kurti', {
    id: 'SO2021',
    size: 'L',
    qty: 1,
    customer: { name: 'Divya K', area: 'Madhapur' },
    placedOn: 'Mon, 10 Nov · 5:20 PM',
    status: 'delivered',
  }),
];

/** DEMO ONLY: first order number for dresses ordered in this session. */
export const NEXT_PRODUCT_ORDER_NUMBER = 2101;

/** DEMO ONLY (until the backend sends real orders): a customer buys a newly added dress after this long. */
export const DEMO_DRESS_ORDER_MS = 10000;
export const demoBuyer = { name: 'Priya Sharma', area: 'Jubilee Hills' };
