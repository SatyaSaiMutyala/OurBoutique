import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { ImageSourcePropType } from 'react-native';
import { useDispatch } from 'react-redux';
import { useSnackbar } from '../components/feedback';
import type { DressBody } from '../contract';
import { seedProductOrders, seedProducts, setMyDressCommissionPct, toProductOrder, toVendorProduct } from '../data/products';
import { navigationRef } from '../navigation/navigationRef';
import {
  api,
  useAddDressMutation,
  useGetMeQuery,
  usePackDressOrderMutation,
  useRemoveDressMutation,
  useUpdateDressMutation,
  useUploadDressPhotoMutation,
} from '../services/api/api';
import { failureMessage } from '../services/api/baseQuery';
import type { ProductOrder, VendorProduct } from '../types/models';
import { productState, toPack, type ProductDetails } from '../utils/products';
import { ORDERS_FRESH_MS } from './OrdersProvider';
import { usePartner } from './PartnerProvider';

type ProductsContextValue = {
  /** The partner's ready-made dresses, newest first. */
  products: VendorProduct[];
  /** Customers' orders for them, newest first. */
  productOrders: ProductOrder[];
  /** Logged in, before the first list has come. */
  loading: boolean;
  /** Dresses customers can buy right now. */
  liveCount: number;
  /** Orders waiting for the partner to pack. */
  toPackCount: number;
  getProduct: (id?: string) => VendorProduct | undefined;
  getProductOrder: (id?: string) => ProductOrder | undefined;
  /** Each of these shows its own snackbar and answers whether it worked. */
  addProduct: (details: ProductDetails) => Promise<boolean>;
  updateProduct: (id: string, details: ProductDetails) => Promise<boolean>;
  setProductLive: (id: string, live: boolean) => Promise<boolean>;
  deleteProduct: (id: string) => Promise<boolean>;
  /** Parcel is ready → our delivery partner comes to collect it (once every boutique in the order has packed). */
  markPacked: (orderId: string) => Promise<boolean>;
};

const ProductsContext = createContext<ProductsContextValue | null>(null);

const NO_PRODUCTS: VendorProduct[] = [];
const NO_ORDERS: ProductOrder[] = [];
const ENDED = ['session_expired', 'account_blocked', 'unauthorized'];

/** The sentence a sample-mode save shows (the server sends its own once logged in). */
const sampleAdded = (p: ProductDetails) => (p.stock ? `${p.name} is on sale now` : `${p.name} added · sold out until you add stock`);
const sampleLive = (p: VendorProduct, live: boolean) =>
  !live ? `${p.name} is hidden from customers` : p.stock === 0 ? `${p.name} shows as sold out · add stock to sell it` : `Customers can buy ${p.name} now`;

const isPicked = (photo: ImageSourcePropType): photo is { uri: string } =>
  typeof photo === 'object' && photo !== null && !Array.isArray(photo) && typeof (photo as { uri?: unknown }).uri === 'string';

/**
 * Ready-made dresses the partner sells through "Shop Now", and customers' orders for them.
 * Logged in and approved: from the API (GET /partner/dresses and /partner/dress-orders), loaded with
 * the tailoring orders and again on foreground, pull-to-refresh (ConfigSync) or opening another screen
 * when 30 s old — never on a timer. Customers buy on the website and the app; our team records the
 * pickup and the delivery in the admin panel, and the earning goes to the wallet then.
 * Not logged in (previews, tests): the sample dresses, changed on the phone only.
 */
export function ProductsProvider({ children }: { children: ReactNode }) {
  const { showSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const { signedIn, status } = usePartner();
  const live = signedIn && status === 'approved';

  const dressesQuery = api.endpoints.listMyDresses.useQuery(undefined, { skip: !live, refetchOnFocus: true });
  const ordersQuery = api.endpoints.listDressOrders.useQuery(undefined, { skip: !live, refetchOnFocus: true });
  const me = useGetMeQuery(undefined, { skip: !live });
  const [upload] = useUploadDressPhotoMutation();
  const [add] = useAddDressMutation();
  const [update] = useUpdateDressMutation();
  const [remove] = useRemoveDressMutation();
  const [pack] = usePackDressOrderMutation();

  // Every price on screen (your price + the commission) follows the admin's % for this boutique.
  // Set while rendering so the screens below read it in the same pass.
  setMyDressCommissionPct(live ? (me.data?.boutique?.dressCommissionPct ?? null) : undefined);

  const [sampleProducts, setSampleProducts] = useState<VendorProduct[]>(seedProducts);
  const [sampleOrders, setSampleOrders] = useState<ProductOrder[]>(seedProductOrders);
  const nextSample = useRef(1);

  const fail = useCallback((e: unknown) => showSnackbar({ message: failureMessage(e), type: 'error' }), [showSnackbar]);

  // One snackbar when a list can't be loaded (an ended login is handled by PartnerProvider).
  const errorOf = (e: unknown) => (e && !ENDED.includes((e as { code?: string }).code ?? '') ? e : undefined);
  const loadError = errorOf(dressesQuery.error) ?? errorOf(ordersQuery.error);
  const loadFailed = !!loadError;
  useEffect(() => {
    if (loadFailed) fail(loadError);
    // Once per failure, not on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadFailed]);

  // Opening another screen: load again when a list failed or is 30 s old.
  const refetchDresses = dressesQuery.refetch;
  const refetchOrders = ordersQuery.refetch;
  const latest = useRef({ live, dressesFailed: false, ordersFailed: false, dressesAt: 0 as number | undefined, ordersAt: 0 as number | undefined });
  latest.current = {
    live,
    dressesFailed: !!errorOf(dressesQuery.error),
    ordersFailed: !!errorOf(ordersQuery.error),
    dressesAt: dressesQuery.fulfilledTimeStamp,
    ordersAt: ordersQuery.fulfilledTimeStamp,
  };
  useEffect(
    () =>
      navigationRef.addListener('state', () => {
        const { live: on, dressesFailed, ordersFailed, dressesAt, ordersAt } = latest.current;
        if (!on) return;
        const old = (at: number | undefined) => at !== undefined && Date.now() - at > ORDERS_FRESH_MS;
        if (dressesFailed || old(dressesAt)) refetchDresses();
        if (ordersFailed || old(ordersAt)) refetchOrders();
      }),
    [refetchDresses, refetchOrders],
  );

  const products = useMemo(
    () => (live ? (dressesQuery.data?.items.map(toVendorProduct) ?? NO_PRODUCTS) : sampleProducts),
    [live, dressesQuery.data, sampleProducts],
  );
  const productOrders = useMemo(
    () => (live ? (ordersQuery.data?.items.map(toProductOrder) ?? NO_ORDERS) : sampleOrders),
    [live, ordersQuery.data, sampleOrders],
  );
  const productsRef = useRef(products);
  productsRef.current = products;
  const ordersRef = useRef(productOrders);
  ordersRef.current = productOrders;

  // A newly delivered dress order put its earning in the wallet: load the wallet (and its history) again.
  const delivered = useMemo(() => productOrders.filter(o => o.status === 'delivered').length, [productOrders]);
  const deliveredBefore = useRef<number | null>(null);
  const ordersLoaded = live && !!ordersQuery.data;
  useEffect(() => {
    // Counted from the first list on: the orders already delivered then are in the wallet already.
    if (!ordersLoaded) {
      deliveredBefore.current = null;
      return;
    }
    const before = deliveredBefore.current;
    deliveredBefore.current = delivered;
    if (before !== null && delivered > before) dispatch(api.util.invalidateTags(['Wallet']));
  }, [ordersLoaded, delivered, dispatch]);

  // One save at a time (a second tap while the first is on its way does nothing).
  const busy = useRef(false);
  const once = useCallback(async (fn: () => Promise<boolean>) => {
    if (busy.current) return false;
    busy.current = true;
    try {
      return await fn();
    } finally {
      busy.current = false;
    }
  }, []);

  /** The photos as the server wants them: ones it has keep their URL, new picks are uploaded first. */
  const photoRefsOf = useCallback(
    async (photos: ImageSourcePropType[], before?: VendorProduct): Promise<string[]> => {
      const refs: string[] = [];
      for (const photo of photos) {
        const i = before ? before.photos.indexOf(photo) : -1;
        const kept = i >= 0 ? before?.photoRefs[i] : undefined;
        if (kept) refs.push(kept);
        else if (isPicked(photo)) refs.push((await upload({ uri: photo.uri }).unwrap()).id);
      }
      return refs;
    },
    [upload],
  );

  const bodyOf = (details: ProductDetails, photos: string[]): DressBody => ({
    name: details.name,
    categoryId: details.categoryId,
    vendorPrice: details.price,
    mrp: details.mrp,
    sizes: details.sizes,
    stock: details.stock,
    fabric: details.fabric,
    description: details.description,
    photos,
  });

  const addProduct = useCallback(
    (details: ProductDetails) =>
      once(async () => {
        if (!live) {
          const product: VendorProduct = { ...details, id: `my-dress-${nextSample.current++}`, live: true, approval: 'approved', rejectReason: null, photoRefs: [] };
          setSampleProducts(list => [product, ...list]);
          showSnackbar({ message: sampleAdded(details), type: 'success' });
          return true;
        }
        try {
          const res = await add(bodyOf(details, await photoRefsOf(details.photos))).unwrap();
          showSnackbar({ message: res.message ?? sampleAdded(details), type: 'success' });
          return true;
        } catch (e) {
          fail(e);
          return false;
        }
      }),
    [once, live, add, photoRefsOf, showSnackbar, fail],
  );

  const updateProduct = useCallback(
    (id: string, details: ProductDetails) =>
      once(async () => {
        if (!live) {
          setSampleProducts(list => list.map(p => (p.id === id ? { ...p, ...details } : p)));
          showSnackbar({ message: `${details.name} saved`, type: 'success' });
          return true;
        }
        try {
          const before = productsRef.current.find(p => p.id === id);
          const res = await update({ id, ...bodyOf(details, await photoRefsOf(details.photos, before)) }).unwrap();
          showSnackbar({ message: res.message ?? `${details.name} saved`, type: 'success' });
          return true;
        } catch (e) {
          fail(e);
          return false;
        }
      }),
    [once, live, update, photoRefsOf, showSnackbar, fail],
  );

  const setProductLive = useCallback(
    (id: string, on: boolean) =>
      once(async () => {
        const product = productsRef.current.find(p => p.id === id);
        if (!product) return false;
        if (!live) {
          setSampleProducts(list => list.map(p => (p.id === id ? { ...p, live: on } : p)));
          showSnackbar({ message: sampleLive(product, on), type: 'info' });
          return true;
        }
        try {
          const res = await update({ id, live: on }).unwrap();
          showSnackbar({ message: res.message ?? sampleLive(product, on), type: 'info' });
          return true;
        } catch (e) {
          fail(e);
          return false;
        }
      }),
    [once, live, update, showSnackbar, fail],
  );

  const deleteProduct = useCallback(
    (id: string) =>
      once(async () => {
        const product = productsRef.current.find(p => p.id === id);
        if (!product) return false;
        if (!live) {
          setSampleProducts(list => list.filter(p => p.id !== id));
          showSnackbar({ message: `${product.name} deleted`, type: 'info' });
          return true;
        }
        try {
          const res = await remove({ id }).unwrap();
          showSnackbar({ message: res.message ?? `${product.name} deleted`, type: 'info' });
          return true;
        } catch (e) {
          fail(e);
          return false;
        }
      }),
    [once, live, remove, showSnackbar, fail],
  );

  const markPacked = useCallback(
    (orderId: string) =>
      once(async () => {
        const order = ordersRef.current.find(o => o.id === orderId);
        if (!order || !toPack(order)) {
          showSnackbar({ message: 'This order is already packed', type: 'error' });
          return false;
        }
        if (!live) {
          setSampleOrders(list => list.map(o => (o.id === orderId ? { ...o, status: 'packed', packed: true } : o)));
          showSnackbar({ message: 'Packed · our delivery partner is coming to collect it', type: 'success' });
          return true;
        }
        try {
          const res = await pack({ id: orderId }).unwrap();
          showSnackbar({ message: res.message ?? `#${orderId} packed`, type: 'success' });
          return true;
        } catch (e) {
          fail(e);
          return false;
        }
      }),
    [once, live, pack, showSnackbar, fail],
  );

  const loading = live && (dressesQuery.isLoading || ordersQuery.isLoading);
  const value = useMemo(
    () => ({
      products,
      productOrders,
      loading,
      liveCount: products.filter(p => productState(p) === 'live').length,
      toPackCount: productOrders.filter(toPack).length,
      getProduct: (id?: string) => products.find(p => p.id === id),
      getProductOrder: (id?: string) => productOrders.find(o => o.id === id),
      addProduct,
      updateProduct,
      setProductLive,
      deleteProduct,
      markPacked,
    }),
    [products, productOrders, loading, addProduct, updateProduct, setProductLive, deleteProduct, markPacked],
  );

  return <ProductsContext.Provider value={value}>{children}</ProductsContext.Provider>;
}

export function useProducts(): ProductsContextValue {
  const ctx = useContext(ProductsContext);
  if (!ctx) throw new Error('useProducts must be used inside <ProductsProvider>');
  return ctx;
}
