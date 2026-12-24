import { NEXT_SHOP_ORDER_NUMBER, SEED_CART, SEED_SHOP_ORDERS, type CartLine, type ShopOrder, type Size } from '../data/shop';
import { addresses as SEED_ADDRESSES, savedPaymentMethods as SEED_PAYMENT_METHODS, type SavedPaymentMethod } from '../data/user';
import type { Address } from '../types/models';

/**
 * "Shop Now" + profile state shared by the desktop pages and the phone screens:
 * bag, placed shop orders, saved dresses (wishlist), saved addresses and payment methods, notification preference.
 */
export type ShopState = {
  cart: CartLine[];
  orders: ShopOrder[];
  nextOrderNumber: number;
  /** Saved (wishlisted) product ids, newest first. */
  wishlist: string[];
  /** Saved (hearted) boutique ids, newest first. */
  savedBoutiques: string[];
  addresses: Address[];
  paymentMethods: SavedPaymentMethod[];
  notifications: boolean;
};

export const initialShopState: ShopState = {
  cart: SEED_CART.map(l => ({ ...l })),
  orders: SEED_SHOP_ORDERS.map(o => ({ ...o, lines: o.lines.map(l => ({ ...l })) })),
  nextOrderNumber: NEXT_SHOP_ORDER_NUMBER,
  wishlist: [],
  savedBoutiques: [],
  addresses: SEED_ADDRESSES.map(a => ({ ...a })),
  paymentMethods: SEED_PAYMENT_METHODS.map(m => ({ ...m })),
  notifications: true,
};

export const MAX_QTY = 10;

export type ShopAction =
  | { type: 'cart/add'; productId: string; size: Size; qty: number }
  | { type: 'cart/setQty'; productId: string; size: Size; qty: number }
  | { type: 'cart/remove'; productId: string; size: Size }
  | { type: 'cart/clear' }
  /** `fromCart: false` = "Buy Now" order — the bag is left as it was. */
  | { type: 'orders/add'; order: ShopOrder; fromCart?: boolean }
  | { type: 'orders/status'; id: string; status: ShopOrder['status'] }
  | { type: 'wishlist/toggle'; productId: string }
  | { type: 'savedBoutiques/toggle'; boutiqueId: string }
  | { type: 'addresses/set'; addresses: Address[] }
  | { type: 'payments/set'; methods: SavedPaymentMethod[] }
  | { type: 'notifications/set'; on: boolean };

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
    case 'orders/add':
      return {
        ...state,
        orders: [action.order, ...state.orders],
        nextOrderNumber: state.nextOrderNumber + 1,
        cart: action.fromCart === false ? state.cart : [],
      };
    case 'orders/status':
      return { ...state, orders: state.orders.map(o => (o.id === action.id ? { ...o, status: action.status } : o)) };
    case 'wishlist/toggle':
      return {
        ...state,
        wishlist: state.wishlist.includes(action.productId)
          ? state.wishlist.filter(id => id !== action.productId)
          : [action.productId, ...state.wishlist],
      };
    case 'savedBoutiques/toggle':
      return {
        ...state,
        savedBoutiques: state.savedBoutiques.includes(action.boutiqueId)
          ? state.savedBoutiques.filter(id => id !== action.boutiqueId)
          : [action.boutiqueId, ...state.savedBoutiques],
      };
    case 'addresses/set':
      return { ...state, addresses: action.addresses };
    case 'payments/set':
      return { ...state, paymentMethods: action.methods };
    case 'notifications/set':
      return { ...state, notifications: action.on };
  }
}
