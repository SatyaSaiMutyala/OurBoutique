/**
 * "Shop Dresses" — ready-made outfits sold by the partner boutiques (design 03/04 in web/design/mobile-v2).
 * Dummy catalogue until the backend exists. Prices in ₹.
 */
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

export type ShopCategoryId = 'kurtis' | 'salwar-suits' | 'lehengas' | 'western-dresses' | 'gowns';

export type ShopCategory = { id: ShopCategoryId; name: string; image: string };

/** "Shop by Category" tiles, in design order (first four are on the Shop home). */
export const SHOP_CATEGORIES: ShopCategory[] = [
  { id: 'kurtis', name: 'Kurtis', image: catKurtis },
  { id: 'salwar-suits', name: 'Salwar Suits', image: catSalwar },
  { id: 'lehengas', name: 'Lehengas', image: catLehengas },
  { id: 'western-dresses', name: 'Western Dresses', image: catWestern },
  { id: 'gowns', name: 'Long Gowns', image: catGowns },
];

export const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'] as const;
export type Size = (typeof SIZES)[number];

export type Product = {
  id: string;
  name: string;
  price: number;
  mrp: number;
  categoryId: ShopCategoryId;
  /** Selling boutique (same partners as tailoring). */
  boutiqueId: string;
  image: string;
  /** Extra photos for the product page (first = `image`). */
  photos: string[];
  sizes: Size[];
  fabric: string;
  description: string;
  rating: number;
  reviews: number;
};

const P = (p: Omit<Product, 'photos' | 'sizes'> & { photos?: string[]; sizes?: Size[] }): Product => ({
  sizes: ['S', 'M', 'L', 'XL'],
  ...p,
  photos: p.photos ?? [p.image],
});

/** Design 04 order first (6 products), then the rest of the catalogue. */
export const PRODUCTS: Product[] = [
  P({ id: 'pink-embroidered-kurti', name: 'Pink Embroidered Kurti', price: 799, mrp: 1599, categoryId: 'kurtis', boutiqueId: 'sri-vani', image: pPinkKurti, photos: [pPinkKurti, catKurtis], fabric: 'Cotton silk', description: 'Straight-cut kurti with tone-on-tone thread embroidery on the yoke and sleeves. Hand-finished by Sri Vani Boutique.', rating: 4.6, reviews: 214 }),
  P({ id: 'green-embroidered-salwar', name: 'Green Embroidered Salwar Suit', price: 1299, mrp: 2599, categoryId: 'salwar-suits', boutiqueId: 'manju-fashion-hub', image: pGreenSalwar, photos: [pGreenSalwar, catSalwar], fabric: 'Chanderi', description: 'Three-piece suit with zari-embroidered kurta, straight pants and an organza dupatta.', rating: 4.5, reviews: 168 }),
  P({ id: 'maroon-embroidered-lehenga', name: 'Maroon Embroidered Lehenga', price: 2499, mrp: 4999, categoryId: 'lehengas', boutiqueId: 'lakshmi-tailors', image: pMaroonLehenga, photos: [pMaroonLehenga, catLehengas], fabric: 'Georgette', description: 'Flared lehenga with gold motif embroidery, matching choli and a net dupatta with lace border.', rating: 4.7, reviews: 96 }),
  P({ id: 'blue-flared-western', name: 'Blue Flared Western Dress', price: 1599, mrp: 2999, categoryId: 'western-dresses', boutiqueId: 'trendy-stitches', image: pBlueWestern, photos: [pBlueWestern, catWestern], fabric: 'Satin', description: 'Halter-neck fit-and-flare dress with a pleated skirt. Perfect for parties and receptions.', rating: 4.4, reviews: 131 }),
  P({ id: 'floral-print-kurti', name: 'Floral Print Cotton Kurti', price: 899, mrp: 1799, categoryId: 'kurtis', boutiqueId: 'ritu-designer-studio', image: pFloralKurti, fabric: 'Pure cotton', description: 'Breathable everyday kurti with a soft floral print and contrast dupatta.', rating: 4.3, reviews: 88 }),
  P({ id: 'teal-embroidered-salwar', name: 'Teal Embroidered Salwar Suit', price: 1799, mrp: 3599, categoryId: 'salwar-suits', boutiqueId: 'elegant-trends', image: pTealSalwar, fabric: 'Rayon blend', description: 'Jacket-style suit with mirror and thread work, palazzo pants and a printed dupatta.', rating: 4.6, reviews: 142 }),
  P({ id: 'black-embroidered-kurti', name: 'Black Floral Embroidered Kurti', price: 1099, mrp: 2199, categoryId: 'kurtis', boutiqueId: 'sri-vani', image: catBlouses, fabric: 'Rayon', description: 'Black A-line kurti with white floral embroidery on the front panel.', rating: 4.5, reviews: 77 }),
  P({ id: 'navy-off-shoulder-gown', name: 'Navy Off-Shoulder Gown', price: 2199, mrp: 4399, categoryId: 'gowns', boutiqueId: 'elegant-trends', image: catGowns, fabric: 'Satin', description: 'Floor-length off-shoulder gown with a sweetheart neckline and soft pleats.', rating: 4.8, reviews: 63 }),
  P({ id: 'royal-blue-skater', name: 'Royal Blue Skater Dress', price: 1399, mrp: 2799, categoryId: 'western-dresses', boutiqueId: 'trendy-stitches', image: catWestern, fabric: 'Crepe', description: 'Sleeveless skater dress with a fitted bodice and twirl-ready skirt.', rating: 4.2, reviews: 54 }),
  P({ id: 'red-bridal-lehenga', name: 'Red Bridal Lehenga', price: 3499, mrp: 6999, categoryId: 'lehengas', boutiqueId: 'manju-fashion-hub', image: catLehengas, fabric: 'Velvet & net', description: 'Bridal lehenga with heavy zardozi work, can-can skirt and double dupatta.', rating: 4.9, reviews: 41 }),
];

export const findProduct = (id: string | undefined) => PRODUCTS.find(p => p.id === id);
export const findShopCategory = (id: string | undefined) => SHOP_CATEGORIES.find(c => c.id === id);
export const productsIn = (categoryId?: string) => (categoryId ? PRODUCTS.filter(p => p.categoryId === categoryId) : PRODUCTS);
export const discountPct = (p: Pick<Product, 'price' | 'mrp'>) => Math.round((1 - p.price / p.mrp) * 100);

/** Shop orders: free delivery, no platform fee. Delivered in 3–5 days. */
export const SHOP_DELIVERY_NOTE = 'Free delivery in 3–5 days';

/** Seeded cart (design shows a bag badge of 2). */
export const SEED_CART: CartLine[] = [
  { productId: 'pink-embroidered-kurti', size: 'M', qty: 1 },
  { productId: 'blue-flared-western', size: 'S', qty: 1 },
];

export type CartLine = { productId: string; size: Size; qty: number };

export type ShopOrderStatus = 'placed' | 'packed' | 'shipped' | 'delivered';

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

export const SHOP_ORDER_STEPS: { status: ShopOrderStatus; label: string }[] = [
  { status: 'placed', label: 'Order placed' },
  { status: 'packed', label: 'Packed by boutique' },
  { status: 'shipped', label: 'Shipped' },
  { status: 'delivered', label: 'Delivered' },
];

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
