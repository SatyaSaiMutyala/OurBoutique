import { useCallback, useMemo } from 'react';
import { findBoutique } from '../data/boutiques';
import { findProduct, type CartLine, type Product, type ShopOrder, type Size } from '../data/shop';
import type { SavedPaymentMethod } from '../data/user';
import type { Address } from '../types/models';
import { useShopStore } from './shopContext';

export type CartItem = { product: Product; size: Size; qty: number; lineTotal: number; lineMrp: number };

const nowLabel = () => {
  const d = new Date();
  return `${d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })} · ${d
    .toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true })
    .toUpperCase()}`;
};

/** The shopping bag (header badge = `count`). */
export function useCart() {
  const { state, dispatch } = useShopStore();
  const items = useMemo<CartItem[]>(() => toItems(state.cart), [state.cart]);
  const total = items.reduce((s, i) => s + i.lineTotal, 0);
  const mrpTotal = items.reduce((s, i) => s + i.lineMrp, 0);
  return {
    items,
    count: items.reduce((s, i) => s + i.qty, 0),
    total,
    mrpTotal,
    savings: mrpTotal - total,
    add: useCallback((productId: string, size: Size, qty = 1) => dispatch({ type: 'cart/add', productId, size, qty }), [dispatch]),
    setQty: useCallback((productId: string, size: Size, qty: number) => dispatch({ type: 'cart/setQty', productId, size, qty }), [dispatch]),
    remove: useCallback((productId: string, size: Size) => dispatch({ type: 'cart/remove', productId, size }), [dispatch]),
    clear: useCallback(() => dispatch({ type: 'cart/clear' }), [dispatch]),
  };
}

/** Bag lines → priced items (unknown products dropped). */
const toItems = (lines: CartLine[]): CartItem[] =>
  lines.flatMap(l => {
    const product = findProduct(l.productId);
    return product ? [{ product, size: l.size, qty: l.qty, lineTotal: product.price * l.qty, lineMrp: product.mrp * l.qty }] : [];
  });

/**
 * Placed shop orders. `placeOrder` buys the bag (and empties it) or, given `lines` ("Buy Now"),
 * just those lines (the bag is left alone). Returns null when there is nothing to buy.
 */
export function useShopOrders() {
  const { state, dispatch } = useShopStore();
  const cart = useCart();
  const placeOrder = useCallback(
    (address: string, paidWith: string, lines?: CartLine[]): ShopOrder | null => {
      const items = lines ? toItems(lines) : cart.items;
      if (!items.length) return null;
      const order: ShopOrder = {
        id: `SO${state.nextOrderNumber}`,
        lines: items.map(i => ({ productId: i.product.id, size: i.size, qty: i.qty })),
        total: items.reduce((s, i) => s + i.lineTotal, 0),
        mrpTotal: items.reduce((s, i) => s + i.lineMrp, 0),
        address,
        paidWith,
        placedOn: nowLabel(),
        status: 'placed',
      };
      dispatch({ type: 'orders/add', order, fromCart: !lines });
      return order;
    },
    [cart.items, dispatch, state.nextOrderNumber],
  );
  const getOrder = useCallback((id: string | undefined) => state.orders.find(o => o.id === id), [state.orders]);
  return { orders: state.orders, getOrder, placeOrder };
}

/** Priced items for arbitrary lines (Buy Now checkout). */
export const itemsFor = toItems;

/** Saved dresses (heart toggle on product pages, /saved). */
export function useWishlist() {
  const { state, dispatch } = useShopStore();
  const ids = state.wishlist;
  const products = useMemo(() => ids.flatMap(id => findProduct(id) ?? []), [ids]);
  return {
    ids,
    products,
    has: useCallback((productId: string) => ids.includes(productId), [ids]),
    toggle: useCallback((productId: string) => dispatch({ type: 'wishlist/toggle', productId }), [dispatch]),
  };
}

/** Saved boutiques (heart on the boutique page, "Saved boutiques" on /saved). */
export function useSavedBoutiques() {
  const { state, dispatch } = useShopStore();
  const ids = state.savedBoutiques;
  const boutiques = useMemo(() => ids.flatMap(id => findBoutique(id) ?? []), [ids]);
  return {
    ids,
    boutiques,
    has: useCallback((boutiqueId: string) => ids.includes(boutiqueId), [ids]),
    toggle: useCallback((boutiqueId: string) => dispatch({ type: 'savedBoutiques/toggle', boutiqueId }), [dispatch]),
  };
}

/** Saved addresses — shared by My Account → Addresses and checkout. */
export function useAddresses() {
  const { state, dispatch } = useShopStore();
  const setAddresses = useCallback((addresses: Address[]) => dispatch({ type: 'addresses/set', addresses }), [dispatch]);
  return { addresses: state.addresses, setAddresses };
}

/** Saved UPI IDs / cards (My Account → Payment methods). */
export function useSavedPayments() {
  const { state, dispatch } = useShopStore();
  const setMethods = useCallback((methods: SavedPaymentMethod[]) => dispatch({ type: 'payments/set', methods }), [dispatch]);
  return { methods: state.paymentMethods, setMethods };
}

/** WhatsApp & app notification preference (Account → Notifications). */
export function useNotificationsPref() {
  const { state, dispatch } = useShopStore();
  const setOn = useCallback((on: boolean) => dispatch({ type: 'notifications/set', on }), [dispatch]);
  return { on: state.notifications, setOn };
}
