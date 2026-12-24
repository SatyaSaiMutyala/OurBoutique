import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useSnackbar } from '../components/feedback';
import { DEMO_SHOP_STEP_MS, nextShopStatus, type ShopOrderStatus } from '../contract';
import {
  DEMO_DRESS_ORDER_MS,
  NEXT_PRODUCT_ORDER_NUMBER,
  customerPriceOf,
  demoBuyer,
  seedProductOrders,
  seedProducts,
} from '../data/products';
import { today } from '../data/partner';
import type { ProductOrder, VendorProduct } from '../types/models';
import { formatINR } from '../utils/format';
import { productState, type ProductDetails } from '../utils/products';
import { useOrders } from './OrdersProvider';

type ProductsContextValue = {
  /** The partner's ready-made dresses, newest first. */
  products: VendorProduct[];
  /** Customers' orders for them, newest first. */
  productOrders: ProductOrder[];
  /** Dresses customers can buy right now. */
  liveCount: number;
  /** Orders waiting for the partner to pack. */
  toPackCount: number;
  getProduct: (id?: string) => VendorProduct | undefined;
  getProductOrder: (id?: string) => ProductOrder | undefined;
  addProduct: (details: ProductDetails) => VendorProduct;
  updateProduct: (id: string, details: ProductDetails) => void;
  setProductLive: (id: string, live: boolean) => void;
  deleteProduct: (id: string) => void;
  /** Parcel is ready → our delivery partner comes to collect it. False when it was already packed. */
  markPacked: (orderId: string) => boolean;
};

const ProductsContext = createContext<ProductsContextValue | null>(null);

/**
 * Ready-made dresses the partner sells through "Shop Now", and the orders for them. In memory until the
 * backend exists; until then the customer side (someone buying a new dress) and our delivery partner
 * (collecting and delivering a packed parcel) are simulated.
 */
export function ProductsProvider({ children }: { children: ReactNode }) {
  const { showSnackbar } = useSnackbar();
  const { creditSale } = useOrders();
  const [products, setProducts] = useState<VendorProduct[]>(seedProducts);
  const [productOrders, setProductOrders] = useState<ProductOrder[]>(seedProductOrders);
  // Latest values for timers and back-to-back taps.
  const productsRef = useRef(products);
  const ordersRef = useRef(productOrders);
  const nextProduct = useRef(1);
  const nextOrder = useRef(NEXT_PRODUCT_ORDER_NUMBER);

  const saveProducts = useCallback((next: VendorProduct[]) => {
    productsRef.current = next;
    setProducts(next);
  }, []);
  const saveOrders = useCallback((next: ProductOrder[]) => {
    ordersRef.current = next;
    setProductOrders(next);
  }, []);

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = useCallback((ms: number, fn: () => void) => {
    timers.current.push(setTimeout(fn, ms));
  }, []);

  /** Moves an order one step, only when `to` is the contract's next status. */
  const advance = useCallback(
    (id: string, to: ShopOrderStatus): ProductOrder | null => {
      const order = ordersRef.current.find(o => o.id === id);
      if (!order || nextShopStatus(order.status) !== to) return null;
      const updated = { ...order, status: to };
      saveOrders(ordersRef.current.map(o => (o.id === id ? updated : o)));
      return updated;
    },
    [saveOrders],
  );

  /** Demo: a customer buys one piece of a newly added dress (if it is still on sale). */
  const demoPurchase = useCallback(
    (productId: string) => {
      const product = productsRef.current.find(p => p.id === productId);
      if (!product || productState(product) !== 'live') return;
      const order: ProductOrder = {
        id: `SO${nextOrder.current++}`,
        productId,
        productName: product.name,
        photo: product.photos[0],
        size: product.sizes[0],
        qty: 1,
        unitPrice: product.price,
        total: customerPriceOf(product.price),
        customer: demoBuyer,
        placedOn: `${today.label} · now`,
        status: 'placed',
      };
      saveOrders([order, ...ordersRef.current]);
      saveProducts(productsRef.current.map(p => (p.id === productId ? { ...p, stock: p.stock - 1 } : p)));
      showSnackbar({ message: `New dress order #${order.id} · ${product.name} · pack it now`, type: 'success' });
    },
    [saveOrders, saveProducts, showSnackbar],
  );

  const addProduct = useCallback(
    (details: ProductDetails) => {
      const product: VendorProduct = { ...details, id: `my-dress-${nextProduct.current++}`, live: true };
      saveProducts([product, ...productsRef.current]);
      later(DEMO_DRESS_ORDER_MS, () => demoPurchase(product.id));
      return product;
    },
    [saveProducts, later, demoPurchase],
  );

  const updateProduct = useCallback(
    (id: string, details: ProductDetails) => saveProducts(productsRef.current.map(p => (p.id === id ? { ...p, ...details } : p))),
    [saveProducts],
  );

  const setProductLive = useCallback(
    (id: string, live: boolean) => saveProducts(productsRef.current.map(p => (p.id === id ? { ...p, live } : p))),
    [saveProducts],
  );

  const deleteProduct = useCallback((id: string) => saveProducts(productsRef.current.filter(p => p.id !== id)), [saveProducts]);

  const markPacked = useCallback(
    (orderId: string) => {
      if (!advance(orderId, 'packed')) return false;
      // Demo: our delivery partner collects the parcel, then hands it to the customer.
      later(DEMO_SHOP_STEP_MS, () => {
        if (advance(orderId, 'shipped')) showSnackbar({ message: `#${orderId} collected by our delivery partner`, type: 'info' });
      });
      later(DEMO_SHOP_STEP_MS * 2, () => {
        const order = advance(orderId, 'delivered');
        if (order) showSnackbar({ message: `#${orderId} delivered · +${formatINR(creditSale(order))}`, type: 'success' });
      });
      return true;
    },
    [advance, later, creditSale, showSnackbar],
  );

  const value = useMemo(
    () => ({
      products,
      productOrders,
      liveCount: products.filter(p => productState(p) === 'live').length,
      toPackCount: productOrders.filter(o => o.status === 'placed').length,
      getProduct: (id?: string) => products.find(p => p.id === id),
      getProductOrder: (id?: string) => productOrders.find(o => o.id === id),
      addProduct,
      updateProduct,
      setProductLive,
      deleteProduct,
      markPacked,
    }),
    [products, productOrders, addProduct, updateProduct, setProductLive, deleteProduct, markPacked],
  );

  return <ProductsContext.Provider value={value}>{children}</ProductsContext.Provider>;
}

export function useProducts(): ProductsContextValue {
  const ctx = useContext(ProductsContext);
  if (!ctx) throw new Error('useProducts must be used inside <ProductsProvider>');
  return ctx;
}
