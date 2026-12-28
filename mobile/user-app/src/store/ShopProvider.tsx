import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, type ReactNode } from 'react';
import { useSnackbar } from '../components/feedback';
import type { Size } from '../contract';
import { findProduct, seedCart, toShopOrder, type CartLine, type Product, type ShopOrder } from '../data/shop';
import { navigationRef } from '../navigation/navigationRef';
import { api, useCreateDressOrderMutation, useDressOrderActionMutation } from '../services/api/api';
import { failureMessage } from '../services/api/baseQuery';
import { CheckoutFailed, openCheckout } from '../services/payments/checkout';
import { useAccount } from './AccountProvider';
import { ORDERS_FRESH_MS } from './OrdersProvider';

export const MAX_QTY = 10;

export type CartItem = { product: Product; size: Size; qty: number; lineTotal: number; lineMrp: number };

/** Kept on this phone: the bag and the hearted dresses (her dress orders come from the API). */
type ShopState = {
  cart: CartLine[];
  /** Hearted product ids, newest first. */
  wishlist: string[];
};

type ShopAction =
  | { type: 'cart/add'; line: CartLine }
  | { type: 'cart/setQty'; productId: string; size: Size; qty: number }
  | { type: 'cart/clear' }
  | { type: 'wishlist/toggle'; productId: string }
  | { type: 'reset' };

const initialState: ShopState = { cart: seedCart, wishlist: [] };

function reducer(state: ShopState, action: ShopAction): ShopState {
  switch (action.type) {
    case 'cart/add': {
      const { productId, size, qty } = action.line;
      const found = state.cart.some(l => l.productId === productId && l.size === size);
      return {
        ...state,
        cart: found
          ? state.cart.map(l => (l.productId === productId && l.size === size ? { ...l, qty: Math.min(MAX_QTY, l.qty + qty) } : l))
          : [...state.cart, { productId, size, qty: Math.min(MAX_QTY, qty) }],
      };
    }
    case 'cart/setQty':
      return {
        ...state,
        cart: state.cart.flatMap(l => {
          if (l.productId !== action.productId || l.size !== action.size) return l;
          return action.qty > 0 ? { ...l, qty: Math.min(MAX_QTY, action.qty) } : [];
        }),
      };
    case 'cart/clear':
      return { ...state, cart: [] };
    case 'wishlist/toggle':
      return {
        ...state,
        wishlist: state.wishlist.includes(action.productId)
          ? state.wishlist.filter(id => id !== action.productId)
          : [action.productId, ...state.wishlist],
      };
    case 'reset':
      return initialState;
  }
}

/** Bag lines → priced items (unknown products dropped). */
export const itemsFor = (lines: CartLine[]): CartItem[] =>
  lines.flatMap(l => {
    const product = findProduct(l.productId);
    return product ? [{ product, size: l.size, qty: l.qty, lineTotal: product.price * l.qty, lineMrp: product.mrp * l.qty }] : [];
  });

export const totalsFor = (items: CartItem[]) => {
  const total = items.reduce((sum, i) => sum + i.lineTotal, 0);
  const mrpTotal = items.reduce((sum, i) => sum + i.lineMrp, 0);
  return { count: items.reduce((sum, i) => sum + i.qty, 0), total, mrpTotal, savings: mrpTotal - total };
};

type ShopContextValue = ShopState & {
  /** Her dress orders from the API (newest first). */
  orders: ShopOrder[];
  /** Her dress orders are loading for the first time after login. */
  ordersLoading: boolean;
  addToCart: (productId: string, size: Size, qty?: number) => void;
  setQty: (productId: string, size: Size, qty: number) => void;
  toggleWishlist: (productId: string) => void;
  /**
   * Buys the bag (emptied once paid) or, given `lines` ("Buy Now"), just those: the server prices them
   * and opens the checkout, then checks the payment and takes the stock. Resolves the placed order, or
   * null (nothing to buy, checkout closed, sold out while paying — the snackbar says which).
   */
  placeOrder: (addressId: string, paidWith: string, lines?: CartLine[]) => Promise<ShopOrder | null>;
  /** Before a boutique packs it: cancelled and refunded in full. False when it couldn't. */
  cancelOrder: (id: string) => Promise<boolean>;
  resetShop: () => void;
};

const ShopContext = createContext<ShopContextValue | null>(null);
const NO_ORDERS: ShopOrder[] = [];

/**
 * The bag and saved dresses (on this phone), and her dress orders (GET /me/dress-orders): loaded after
 * login, and again when the app comes back to the foreground, on pull-to-refresh or when she opens
 * another screen and the list is 30 s old — never on a timer.
 */
export function ShopProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { signedIn } = useAccount();
  const { showSnackbar } = useSnackbar();
  const query = api.endpoints.listMyDressOrders.useQuery(undefined, { skip: !signedIn, refetchOnFocus: true });
  const [create] = useCreateDressOrderMutation();
  const [act] = useDressOrderActionMutation();
  const { refetch } = query;

  const addToCart = useCallback((productId: string, size: Size, qty = 1) => dispatch({ type: 'cart/add', line: { productId, size, qty } }), []);
  const setQty = useCallback((productId: string, size: Size, qty: number) => dispatch({ type: 'cart/setQty', productId, size, qty }), []);
  const toggleWishlist = useCallback((productId: string) => dispatch({ type: 'wishlist/toggle', productId }), []);
  const resetShop = useCallback(() => dispatch({ type: 'reset' }), []);
  const fail = useCallback(
    (e: unknown) => showSnackbar({ message: e instanceof CheckoutFailed ? e.message : failureMessage(e), type: 'error' }),
    [showSnackbar],
  );

  // One snackbar when the list can't be loaded (an ended login is handled by AccountProvider).
  const loadError = query.error && !['session_expired', 'account_blocked'].includes((query.error as { code?: string }).code ?? '') ? query.error : undefined;
  const loadFailed = !!loadError;
  useEffect(() => {
    if (loadFailed) fail(loadError);
    // Once per failure, not on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadFailed]);

  // Opening another screen: load again when the list failed or is 30 s old.
  const latest = useRef({ signedIn, failed: loadFailed, at: query.fulfilledTimeStamp });
  latest.current = { signedIn, failed: loadFailed, at: query.fulfilledTimeStamp };
  useEffect(
    () =>
      navigationRef.addListener('state', () => {
        const { signedIn: inNow, failed, at } = latest.current;
        if (inNow && (failed || (at !== undefined && Date.now() - at > ORDERS_FRESH_MS))) refetch();
      }),
    [refetch],
  );

  const orders = useMemo(() => (signedIn && query.data ? query.data.items.map(toShopOrder) : NO_ORDERS), [signedIn, query.data]);

  const placeOrder = useCallback(
    async (addressId: string, paidWith: string, lines?: CartLine[]) => {
      const items = itemsFor(lines ?? state.cart);
      if (!items.length) return null;
      try {
        const { order, checkout } = await create({ addressId, lines: items.map(i => ({ dressId: i.product.id, size: i.size, qty: i.qty })) }).unwrap();
        const result = await openCheckout(checkout, paidWith);
        if (!result) {
          showSnackbar({ message: 'Payment cancelled · nothing was charged.', type: 'info' });
          return null;
        }
        const res = await act({ id: order.id, action: 'checkout/verify', ...result }).unwrap();
        if (res.status === 'cancelled') {
          // Sold out while she paid: the server refunds it at once.
          showSnackbar({ message: `Sorry, a dress in #${res.id} sold out while you paid · your money is being refunded.`, type: 'info' });
          return null;
        }
        if (!lines) dispatch({ type: 'cart/clear' });
        showSnackbar({ message: `Payment successful · Order #${res.id} placed`, type: 'success' });
        return toShopOrder(res);
      } catch (e) {
        fail(e);
        return null;
      }
    },
    [act, create, fail, showSnackbar, state.cart],
  );

  const cancelOrder = useCallback(
    async (id: string) => {
      try {
        const res = await act({ id, action: 'cancel' }).unwrap();
        showSnackbar({ message: res.refunded > 0 ? `#${id} cancelled · ₹${res.refunded.toLocaleString('en-IN')} will be refunded.` : `#${id} cancelled.`, type: 'info' });
        return true;
      } catch (e) {
        fail(e);
        return false;
      }
    },
    [act, fail, showSnackbar],
  );

  const ordersLoading = signedIn && query.isLoading;
  const value = useMemo(
    () => ({ ...state, orders, ordersLoading, addToCart, setQty, toggleWishlist, placeOrder, cancelOrder, resetShop }),
    [state, orders, ordersLoading, addToCart, setQty, toggleWishlist, placeOrder, cancelOrder, resetShop],
  );
  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop(): ShopContextValue {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error('useShop must be used inside <ShopProvider>');
  return ctx;
}

/** The shopping bag (header badge = `count`). */
export function useCart() {
  const { cart } = useShop();
  return useMemo(() => {
    const items = itemsFor(cart);
    return { items, ...totalsFor(items) };
  }, [cart]);
}
