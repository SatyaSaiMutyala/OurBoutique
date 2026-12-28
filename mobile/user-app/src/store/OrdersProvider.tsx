import { createContext, useCallback, useContext, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { useSnackbar } from '../components/feedback';
import type { BalanceMethod } from '../contract';
import { navigationRef } from '../navigation/navigationRef';
import { api, useOrderActionMutation, useStartCheckoutMutation, type OrderActionArgs } from '../services/api/api';
import { CheckoutFailed, openCheckout } from '../services/payments/checkout';
import { failureMessage } from '../services/api/baseQuery';
import type { Order } from '../types/models';
import { toOrder } from '../utils/orderView';
import { useAccount } from './AccountProvider';

type OrdersContextValue = {
  orders: Order[];
  /** Her orders are loading for the first time after login. */
  loading: boolean;
  getOrder: (id: string) => Order | undefined;
  /** Customer pays the 40% advance after measurements. False when it couldn't (the snackbar says why). */
  payForOrder: (id: string, paidWith?: string) => Promise<boolean>;
  /**
   * Settles the balance while out for delivery: `online` (paid now, `paidWith`) or `cash` to the
   * delivery partner (only when the admin has cash on). False when it couldn't.
   */
  payBalance: (id: string, method: BalanceMethod, paidWith?: string) => Promise<boolean>;
  /** Moves the home visit (`date` "2026-12-03") — only before the tailor has visited. False when it couldn't. */
  rescheduleVisit: (id: string, date: string, time: string) => Promise<boolean>;
  /** Confirms delivery once the balance is settled. False when it couldn't. */
  confirmDelivery: (id: string) => Promise<boolean>;
  /** Cancels while the boutique hasn't measured yet. False when it couldn't. */
  cancelOrder: (id: string) => Promise<boolean>;
  /** Her stars for a delivered order. False when it couldn't. */
  rateOrder: (id: string, rating?: number, review?: string) => Promise<boolean>;
};

const OrdersContext = createContext<OrdersContextValue | null>(null);

/** Opening a screen re-loads her orders when they are older than this (never on a timer). */
export const ORDERS_FRESH_MS = 30_000;
const NO_ORDERS: Order[] = [];

/**
 * Her tailoring orders from the API (GET /me/orders). Loaded after login, and again when the app
 * comes back to the foreground, on pull-to-refresh (ConfigSync) or when she opens another screen
 * and the list is 30 s old — never on a timer. Every change goes to the server, which moves the
 * order with the contract's `nextStatus`; the order it sends back replaces the one shown.
 * This provider is the only subscriber, so screens never call again.
 */
export function OrdersProvider({ children }: { children: ReactNode }) {
  const { signedIn } = useAccount();
  const { showSnackbar } = useSnackbar();
  const query = api.endpoints.listMyOrders.useQuery(undefined, { skip: !signedIn, refetchOnFocus: true });
  const [act] = useOrderActionMutation();
  const [startCheckout] = useStartCheckoutMutation();
  const { refetch } = query;

  const fail = useCallback((e: unknown) => showSnackbar({ message: failureMessage(e), type: 'error' }), [showSnackbar]);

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

  const orders = useMemo(() => (signedIn && query.data ? query.data.items.map(toOrder) : NO_ORDERS), [signedIn, query.data]);
  const getOrder = useCallback((id: string) => orders.find(o => o.id === id), [orders]);

  const run = useCallback(
    async (args: OrderActionArgs) => {
      try {
        await act(args).unwrap();
        return true;
      } catch (e) {
        fail(e);
        return false;
      }
    },
    [act, fail],
  );

  /**
   * Pays online through Razorpay: the server makes the Razorpay order, the native checkout opens on her
   * choice (UPI app, card…), and the server checks Razorpay's signature before the order moves on.
   * Closing the checkout charges nothing. (Server in test mode: no checkout, a test payment.)
   */
  const payOnline = useCallback(
    async (id: string, part: 'advance' | 'balance', paidWith?: string) => {
      try {
        const checkout = await startCheckout({ id, part }).unwrap();
        const result = await openCheckout(checkout, paidWith);
        if (!result) {
          showSnackbar({ message: 'Payment cancelled · nothing was charged.', type: 'info' });
          return false;
        }
        await act({ id, action: 'checkout/verify', ...result }).unwrap();
        return true;
      } catch (e) {
        if (e instanceof CheckoutFailed) showSnackbar({ message: e.message, type: 'error' });
        else fail(e);
        return false;
      }
    },
    [act, startCheckout, fail, showSnackbar],
  );

  const payForOrder = useCallback((id: string, paidWith?: string) => payOnline(id, 'advance', paidWith), [payOnline]);
  const payBalance = useCallback(
    (id: string, method: BalanceMethod, paidWith?: string) => (method === 'cash' ? run({ id, action: 'pay', part: 'balance', method: 'cash' }) : payOnline(id, 'balance', paidWith)),
    [run, payOnline],
  );
  const confirmDelivery = useCallback((id: string) => run({ id, action: 'confirm-delivery' }), [run]);
  const cancelOrder = useCallback((id: string) => run({ id, action: 'cancel' }), [run]);
  const rescheduleVisit = useCallback((id: string, date: string, time: string) => run({ id, action: 'reschedule', date, time }), [run]);
  const rateOrder = useCallback((id: string, rating = 5, review?: string) => run({ id, action: 'rate', rating, ...(review ? { review } : {}) }), [run]);

  const loading = signedIn && query.isLoading;
  const value = useMemo(
    () => ({ orders, loading, getOrder, payForOrder, payBalance, confirmDelivery, cancelOrder, rescheduleVisit, rateOrder }),
    [orders, loading, getOrder, payForOrder, payBalance, confirmDelivery, cancelOrder, rescheduleVisit, rateOrder],
  );

  return <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>;
}

export function useOrders(): OrdersContextValue {
  const ctx = useContext(OrdersContext);
  if (!ctx) throw new Error('useOrders must be used inside <OrdersProvider>');
  return ctx;
}
