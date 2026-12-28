import { SEED_CART, type CartLine, type Size } from '../data/shop';
import { savedPaymentMethods as SEED_PAYMENT_METHODS, type SavedPaymentMethod } from '../data/user';

/**
 * "Shop Now" + profile state shared by the desktop pages and the phone screens:
 * bag, saved dresses (wishlist), payment methods.
 * (Saved addresses, boutiques, dress orders and the notification switch come from the API: store/account.ts, store/shopHooks.ts.)
 */
export type ShopState = {
  cart: CartLine[];
  /** Saved (wishlisted) product ids, newest first. */
  wishlist: string[];
  paymentMethods: SavedPaymentMethod[];
};

export const initialShopState: ShopState = {
  cart: SEED_CART.map(l => ({ ...l })),
  wishlist: [],
  paymentMethods: SEED_PAYMENT_METHODS.map(m => ({ ...m })),
};

export const MAX_QTY = 10;

export type ShopAction =
  | { type: 'cart/add'; productId: string; size: Size; qty: number }
  | { type: 'cart/setQty'; productId: string; size: Size; qty: number }
  | { type: 'cart/remove'; productId: string; size: Size }
  | { type: 'cart/clear' }
  | { type: 'wishlist/toggle'; productId: string }
  | { type: 'payments/set'; methods: SavedPaymentMethod[] };

const same = (l: CartLine, productId: string, size: Size) => l.productId === productId && l.size === size;

export function shopReducer(state: ShopState, action: ShopAction): ShopState {
  switch (action.type) {
    case 'cart/add': {
      const existing = state.cart.find(l => same(l, action.productId, action.size));
      const cart = existing
        ? state.cart.map(l => (l === existing ? { ...l, qty: Math.min(MAX_QTY, l.qty + action.qty) } : l))
        : [...state.cart, { productId: action.productId, size: action.size, qty: Math.min(MAX_QTY, action.qty) }];
      return { ...state, cart };
    }
    case 'cart/setQty':
      return {
        ...state,
        cart:
          action.qty <= 0
            ? state.cart.filter(l => !same(l, action.productId, action.size))
            : state.cart.map(l => (same(l, action.productId, action.size) ? { ...l, qty: Math.min(MAX_QTY, action.qty) } : l)),
      };
    case 'cart/remove':
      return { ...state, cart: state.cart.filter(l => !same(l, action.productId, action.size)) };
    case 'cart/clear':
      return { ...state, cart: [] };
    case 'wishlist/toggle':
      return {
        ...state,
        wishlist: state.wishlist.includes(action.productId)
          ? state.wishlist.filter(id => id !== action.productId)
          : [action.productId, ...state.wishlist],
      };
    case 'payments/set':
      return { ...state, paymentMethods: action.methods };
  }
}
