import type { ImageSourcePropType } from 'react-native';
import { images } from '../assets/images';
import {
  CATALOG,
  PLATFORM_SETTINGS,
  dressCommissionPctOf,
  dressPrice,
  type DressOrderView,
  type PartnerDressView,
  type ProductPhotoKey,
} from '../contract';
import type { ProductOrder, VendorProduct } from '../types/models';
import { dateTimeLabel } from '../utils/orderView';

/** This partner's boutique id in the shared catalogue (sample data). */
export const BOUTIQUE_ID = 'sri-vani';

/** The commission % the admin set for the logged-in boutique (null = the platform default); undefined = sample data. */
let myPct: number | null | undefined;
/** Set by ProductsProvider from the partner's boutique, so every price on screen follows the admin. */
export const setMyDressCommissionPct = (pct: number | null | undefined) => {
  myPct = pct;
};

/** Commission % the admin set for this boutique's dresses (read at use time); customers pay your price + this. */
export const dressCommissionPct = () => (myPct === undefined ? dressCommissionPctOf(BOUTIQUE_ID) : (myPct ?? PLATFORM_SETTINGS.defaultDressCommissionPct));

/** What customers pay for one piece (your price + the commission), e.g. ₹600 → ₹690. */
export const customerPriceOf = (yourPrice: number) => dressPrice(yourPrice, dressCommissionPct());

const PHOTOS: Partial<Record<ProductPhotoKey, ImageSourcePropType>> = images.products;
const FALLBACK_PHOTO: ImageSourcePropType = images.products.catKurtis;

/** A photo from the server: an upload URL, or "asset:product/<key>" for the sample dresses. */
export function productPhoto(ref: string | null | undefined): ImageSourcePropType {
  if (!ref) return FALLBACK_PHOTO;
  const asset = /^asset:product\/(.+)$/.exec(ref);
  if (asset) return PHOTOS[asset[1] as ProductPhotoKey] ?? FALLBACK_PHOTO;
  return { uri: ref };
}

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
  approval: 'approved',
  rejectReason: null,
  photoRefs: [],
}));

const orderOf = (
  productId: string,
  order: Pick<ProductOrder, 'id' | 'customer' | 'placedOn' | 'status' | 'packed'> & { size: ProductOrder['lines'][number]['size']; qty: number },
): ProductOrder => {
  const product = seedProducts.find(p => p.id === productId) ?? seedProducts[0];
  const { size, qty, ...rest } = order;
  return {
    ...rest,
    lines: [{ productId: product.id, productName: product.name, photo: product.photos[0], size, qty, unitPrice: product.price, price: customerPriceOf(product.price) }],
    total: customerPriceOf(product.price) * qty,
    earning: product.price * qty,
  };
};

/** Sample dress orders: one waiting to be packed, one already delivered. */
export const seedProductOrders: ProductOrder[] = [
  orderOf('pink-embroidered-kurti', {
    id: 'SO2036',
    size: 'M',
    qty: 1,
    customer: { name: 'Sneha', area: 'Banjara Hills' },
    placedOn: 'Wed, 3 Dec · 9:10 AM',
    status: 'placed',
    packed: false,
  }),
  orderOf('black-embroidered-kurti', {
    id: 'SO2021',
    size: 'L',
    qty: 1,
    customer: { name: 'Divya', area: 'Madhapur' },
    placedOn: 'Mon, 10 Nov · 5:20 PM',
    status: 'delivered',
    packed: true,
  }),
];

/** The partner's dress from the API (GET /partner/dresses). */
export function toVendorProduct(d: PartnerDressView): VendorProduct {
  return {
    id: d.id,
    name: d.name,
    categoryId: d.categoryId,
    price: d.vendorPrice,
    mrp: d.mrp,
    photos: d.photos.map(productPhoto),
    photoRefs: d.photos,
    sizes: d.sizes,
    stock: d.stock,
    fabric: d.fabric,
    description: d.description,
    live: d.live,
    approval: d.status === 'pending' ? 'pending' : d.status === 'rejected' ? 'rejected' : 'approved',
    rejectReason: d.rejectReason,
  };
}

/** A customer's dress order from the API (GET /partner/dress-orders): only this boutique's pieces come. */
export function toProductOrder(o: DressOrderView): ProductOrder {
  const lines = o.lines.map(l => ({
    productId: l.dressId,
    productName: l.name,
    photo: productPhoto(l.photo),
    size: l.size,
    qty: l.qty,
    unitPrice: l.vendorPrice ?? l.price,
    price: l.price,
  }));
  const status = o.status === 'unpaid' ? 'cancelled' : o.status;
  return {
    id: o.id,
    lines,
    total: o.total,
    earning: o.earning ?? lines.reduce((t, l) => t + l.unitPrice * l.qty, 0),
    customer: { name: o.customer.name, area: o.area },
    placedOn: dateTimeLabel(o.placedAt ?? o.createdAt),
    status,
    // The partner sees only its own lines.
    packed: o.lines.length > 0 && o.lines.every(l => l.packedAt),
  };
}
