import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, type ReactNode } from 'react';
import { useSnackbar } from '../components/feedback';
import { DEMO_SHOP_STEP_MS, nextShopStatus, shopOrderUpdate, type ShopOrderStatus, type Size } from '../contract';
import { findProduct, NEXT_SHOP_ORDER_NUMBER, seedCart, seedShopOrders, type CartLine, type Product, type ShopOrder } from '../data/shop';

export const MAX_QTY = 10;

export type CartItem = { product: Product; size: Size; qty: number; lineTotal: number; lineMrp: number };

type ShopState = {
  cart: CartLine[];
  orders: ShopOrder[];
  /** Hearted product ids, newest first. */
  wishlist: string[];
};

type ShopAction =
  | { type: 'cart/add'; line: CartLine }
  | { type: 'cart/setQty'; productId: string; size: Size; qty: number }
  /** `fromCart: false` = "Buy Now" order — the bag is left as it was. */
  | { type: 'orders/add'; order: ShopOrder; fromCart: boolean }
  | { type: 'orders/status'; id: string; status: ShopOrderStatus }
  | { type: 'wishlist/toggle'; productId: string }
  | { type: 'reset' };

const initialState: ShopState = { cart: seedCart, orders: seedShopOrders, wishlist: [] };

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
    case 'orders/add':
      return { ...state, orders: [action.order, ...state.orders], cart: action.fromCart ? [] : state.cart };
    case 'orders/status':
      return { ...state, orders: state.orders.map(o => (o.id === action.id ? { ...o, status: action.status } : o)) };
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
  addToCart: (productId: string, size: Size, qty?: number) => void;
  setQty: (productId: string, size: Size, qty: number) => void;
  toggleWishlist: (productId: string) => void;
  /** Buys the bag (and empties it) or, given `lines` ("Buy Now"), just those. Null when there is nothing to buy. */
  placeOrder: (address: string, paidWith: string, lines?: CartLine[]) => ShopOrder | null;
  resetShop: () => void;
};

/**
 * DEMO ONLY: a dress ordered in this session is packed by the boutique, collected by our delivery
 * partner and delivered, one step every `DEMO_SHOP_STEP_MS`. The backend's updates replace this.
 */
function useDemoDelivery(orders: ShopOrder[], onStatus: (id: string, status: ShopOrderStatus) => void) {
  const moving = orders.find(o => o.status !== 'delivered');
  const id = moving?.id;
  const next = moving ? nextShopStatus(moving.status) : null;
  useEffect(() => {
    if (!id || !next) return;
    const timer = setTimeout(() => onStatus(id, next), DEMO_SHOP_STEP_MS);
    return () => clearTimeout(timer);
  }, [id, next, onStatus]);
}

const ShopContext = createContext<ShopContextValue | null>(null);

/** Bag, dress orders and saved dresses. In memory until the backend exists. */
export function ShopProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const nextNumber = useRef(NEXT_SHOP_ORDER_NUMBER);

  const addToCart = useCallback((productId: string, size: Size, qty = 1) => dispatch({ type: 'cart/add', line: { productId, size, qty } }), []);
  const setQty = useCallback((productId: string, size: Size, qty: number) => dispatch({ type: 'cart/setQty', productId, size, qty }), []);
  const toggleWishlist = useCallback((productId: string) => dispatch({ type: 'wishlist/toggle', productId }), []);
  const resetShop = useCallback(() => dispatch({ type: 'reset' }), []);

  const { showSnackbar } = useSnackbar();
  const onStatus = useCallback(
    (id: string, status: ShopOrderStatus) => {
      dispatch({ type: 'orders/status', id, status });
      showSnackbar({ message: shopOrderUpdate(id, status), type: 'success' });
    },
    [showSnackbar],
  );
  useDemoDelivery(state.orders, onStatus);

  const placeOrder = useCallback(
    (address: string, paidWith: string, lines?: CartLine[]) => {
      const items = itemsFor(lines ?? state.cart);
      if (!items.length) return null;
      const { total, mrpTotal } = totalsFor(items);
      const order: ShopOrder = {
        id: `SO${nextNumber.current}`,
        lines: items.map(i => ({ productId: i.product.id, size: i.size, qty: i.qty })),
        total,
        mrpTotal,
        address,
        paidWith,
        placedOn: 'Today',
        status: 'placed',
      };
      nextNumber.current += 1;
      dispatch({ type: 'orders/add', order, fromCart: !lines });
      return order;
    },
    [state.cart],
  );

  const value = useMemo(
    () => ({ ...state, addToCart, setQty, toggleWishlist, placeOrder, resetShop }),
    [state, addToCart, setQty, toggleWishlist, placeOrder, resetShop],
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
