import { skipToken } from '@reduxjs/toolkit/query/react';
import { useCallback, useMemo } from 'react';
import { useSnackbar } from '../components/feedback';
import { findProduct, toShopOrder, type CartLine, type Product, type ShopOrder, type Size } from '../data/shop';
import type { SavedPaymentMethod } from '../data/user';
import { api, useCreateDressOrderMutation, useDressOrderActionMutation } from '../services/api/api';
import { failureMessage } from '../services/api/baseQuery';
import { CheckoutUnavailable, openCheckout } from '../services/payments/checkout';
import { useStore } from './context';
import { useShopStore } from './shopContext';

export type CartItem = { product: Product; size: Size; qty: number; lineTotal: number; lineMrp: number };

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

const NO_SHOP_ORDERS: ShopOrder[] = [];

/**
 * Her dress orders from the API (newest first): AccountSync loads them after login and again when she
 * comes back to the tab — no polling. `placeOrder` buys the bag (and empties it once paid) or, given
 * `lines` ("Buy Now"), just those lines: the server prices them and opens the checkout (Razorpay, or a
 * test payment when the server is in test mode), then checks the payment and takes the stock. Resolves
 * the placed order, or null (nothing to buy, checkout closed, sold out — a snackbar says which).
 */
export function useShopOrders() {
  const { state } = useStore();
  const { dispatch } = useShopStore();
  const { showError, showInfo, showSuccess } = useSnackbar();
  const cart = useCart();
  const list = api.endpoints.listMyDressOrders.useQueryState(state.signedIn ? undefined : skipToken);
  const orders = useMemo(() => (state.signedIn && list.data ? list.data.items.map(toShopOrder) : NO_SHOP_ORDERS), [list.data, state.signedIn]);
  const [create] = useCreateDressOrderMutation();
  const [act] = useDressOrderActionMutation();

  const placeOrder = useCallback(
    async (addressId: string, methodLabel: string, lines?: CartLine[]): Promise<ShopOrder | null> => {
      const items = lines ? toItems(lines) : cart.items;
      if (!items.length) return null;
      try {
        const { order, checkout } = await create({ addressId, lines: items.map(i => ({ dressId: i.product.id, size: i.size, qty: i.qty })) }).unwrap();
        const result = await openCheckout(checkout, methodLabel);
        if (!result) {
          showInfo('Payment cancelled · nothing was charged.');
          return null;
        }
        const res = await act({ id: order.id, action: 'checkout/verify', ...result }).unwrap();
        if (res.status === 'cancelled') {
          // Sold out while she paid: the server refunds it at once.
          showInfo(`Sorry, a dress in #${res.id} sold out while you paid · your money is being refunded.`);
          return null;
        }
        if (!lines) dispatch({ type: 'cart/clear' });
        showSuccess(`Payment successful · Order #${res.id} placed`);
        return toShopOrder(res);
      } catch (e) {
        showError(e instanceof CheckoutUnavailable ? e.message : failureMessage(e));
        return null;
      }
    },
    [act, cart.items, create, dispatch, showError, showInfo, showSuccess],
  );

  /** Before a boutique packs it: cancelled and refunded in full (the server's sentence shows). */
  const cancelOrder = useCallback(
    async (id: string): Promise<boolean> => {
      try {
        const res = await act({ id, action: 'cancel' }).unwrap();
        showInfo(res.refunded > 0 ? `#${id} cancelled · ₹${res.refunded.toLocaleString('en-IN')} will be refunded.` : `#${id} cancelled.`);
        return true;
      } catch (e) {
        showError(failureMessage(e));
        return false;
      }
    },
    [act, showError, showInfo],
  );

  const getOrder = useCallback((id: string | undefined) => orders.find(o => o.id === id), [orders]);
  return { orders, loading: list.isLoading, getOrder, placeOrder, cancelOrder };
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

/** Saved UPI IDs / cards (My Account → Payment methods). */
export function useSavedPayments() {
  const { state, dispatch } = useShopStore();
  const setMethods = useCallback((methods: SavedPaymentMethod[]) => dispatch({ type: 'payments/set', methods }), [dispatch]);
  return { methods: state.paymentMethods, setMethods };
}
