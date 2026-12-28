import type { ImageSourcePropType } from 'react-native';
import { PRODUCT_LIMITS, type ShopCategoryId, type Size } from '../contract';
import { customerPriceOf } from '../data/products';
import type { ProductOrder, ProductOrderStatus, VendorProduct } from '../types/models';
import { formatINR } from './format';

/** What the partner has typed so far (numbers stay text while editing). */
export type ProductDraft = {
  photos: ImageSourcePropType[];
  name: string;
  categoryId: ShopCategoryId | null;
  price: string;
  mrp: string;
  sizes: Size[];
  stock: string;
  fabric: string;
  description: string;
};

export type ProductDetails = Omit<VendorProduct, 'id' | 'live' | 'approval' | 'rejectReason' | 'photoRefs'>;

export const emptyDraft: ProductDraft = {
  photos: [],
  name: '',
  categoryId: null,
  price: '',
  mrp: '',
  sizes: [],
  stock: '',
  fabric: '',
  description: '',
};

export const draftOf = (p: VendorProduct): ProductDraft => ({
  photos: p.photos,
  name: p.name,
  categoryId: p.categoryId,
  price: String(p.price),
  mrp: String(p.mrp),
  sizes: p.sizes,
  stock: String(p.stock),
  fabric: p.fabric,
  description: p.description,
});

/** Keeps digits only ("₹1,299" → "1299"). */
export const digitsOnly = (text: string) => text.replace(/\D/g, '');

/** Checks the form top to bottom; returns the product to save, or the first thing to fix. */
export function parseDraft(d: ProductDraft): { product: ProductDetails } | { error: string } {
  const { nameMin, nameMax, priceMin, priceMax, stockMax } = PRODUCT_LIMITS;
  const name = d.name.trim().replace(/\s+/g, ' ');
  const price = Number(d.price);
  // Left empty = no discount shown (MRP = what customers pay).
  const mrp = d.mrp ? Number(d.mrp) : customerPriceOf(price);
  const stock = Number(d.stock);

  if (!d.photos.length) return { error: 'Add at least one photo of the dress' };
  if (name.length < nameMin) return { error: `Enter the dress name (at least ${nameMin} letters)` };
  if (name.length > nameMax) return { error: `Keep the dress name under ${nameMax} letters` };
  if (!d.categoryId) return { error: 'Choose a category' };
  if (!d.price || price < priceMin || price > priceMax) {
    return { error: `Enter a price between ${formatINR(priceMin)} and ${formatINR(priceMax)}` };
  }
  if (d.mrp && mrp < customerPriceOf(price)) {
    return { error: `MRP can’t be less than what customers pay (${formatINR(customerPriceOf(price))})` };
  }
  if (mrp > priceMax) return { error: `MRP can’t be more than ${formatINR(priceMax)}` };
  if (!d.sizes.length) return { error: 'Choose at least one size' };
  if (!d.stock || stock > stockMax) return { error: `Enter how many pieces you have (0–${stockMax})` };

  return {
    product: {
      photos: d.photos,
      name,
      categoryId: d.categoryId,
      price,
      mrp,
      sizes: d.sizes,
      stock,
      fabric: d.fabric.trim(),
      description: d.description.trim(),
    },
  };
}

/** What customers see in "Shop Now" (pending / rejected: our team hasn't approved it). */
export type ProductState = 'live' | 'soldOut' | 'hidden' | 'pending' | 'rejected';
export const productState = (p: Pick<VendorProduct, 'live' | 'stock'> & Partial<Pick<VendorProduct, 'approval'>>): ProductState =>
  p.approval === 'pending' ? 'pending' : p.approval === 'rejected' ? 'rejected' : !p.live ? 'hidden' : p.stock === 0 ? 'soldOut' : 'live';

/** Partner-side wording of a dress order's status. */
export const PRODUCT_ORDER_LABELS: Record<ProductOrderStatus, string> = {
  placed: 'Pack now',
  packed: 'Pickup requested',
  shipped: 'On the way',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

/** Waiting for this boutique to pack its pieces. */
export const toPack = (o: Pick<ProductOrder, 'status' | 'packed'>) => o.status === 'placed' && !o.packed;

/** The label of an order in the list: "Packed · waiting for the other boutique" when only your part is done. */
export const productOrderLabel = (o: Pick<ProductOrder, 'status' | 'packed'>) =>
  o.status === 'placed' && o.packed ? 'Packed' : PRODUCT_ORDER_LABELS[o.status];

/** "Pink Embroidered Kurti" or "Pink Embroidered Kurti + 1 more". */
export const productOrderTitle = (o: Pick<ProductOrder, 'lines'>) =>
  o.lines.length > 1 ? `${o.lines[0]!.productName} + ${o.lines.length - 1} more` : (o.lines[0]?.productName ?? 'Dress');

/** Pieces in the order (all sizes). */
export const productOrderPieces = (o: Pick<ProductOrder, 'lines'>) => o.lines.reduce((n, l) => n + l.qty, 0);
