import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useSnackbar } from '../components/feedback';
import { DEMO_PARTNER_ACCEPTS_AFTER_MS, NEXT_ORDER_NUMBER, nextStatus, type OrderEvent } from '../contract';
import { seedOrders } from '../data/orders';
import type { Order } from '../types/models';
import { formatINR } from '../utils/format';
import { orderTotal } from '../utils/orders';
import { buildBookingOrder, type BookingContext, type BookingDraft } from './bookingDraft';
import { demoPartnerStep, demoVisitMeasurements } from './demo';

type OrdersContextValue = {
  orders: Order[];
  getOrder: (id: string) => Order | undefined;
  /** Free booking — creates a `request` order from the draft. Returns the new id, or null for an empty cart. */
  createBooking: (draft: BookingDraft, context?: BookingContext) => string | null;
  /** Customer pays the full bill after measurements (`customerPay` → fabricCollected). False if not allowed. */
  payForOrder: (id: string) => boolean;
  /** `customerConfirmDelivery` → delivered. False if not allowed. */
  confirmDelivery: (id: string) => boolean;
  /** `customerCancel` (while request / accepted) → cancelled. False if not allowed. */
  cancelOrder: (id: string) => boolean;
  rateOrder: (id: string) => void;
};

const OrdersContext = createContext<OrdersContextValue | null>(null);

const nowStamp = () => 'Today';

/**
 * In-memory order store with sample data (UI-only phase). Every status change goes through the
 * shared contract's `nextStatus`, exactly like the customer web and the partner app (docs/ORDER_FLOW.md).
 * When the backend lands, swap these actions for API calls — screens stay unchanged.
 */
export function OrdersProvider({ children }: { children: ReactNode }) {
  const { showSnackbar } = useSnackbar();
  const [orders, setOrders] = useState<Order[]>(seedOrders);
  // Latest orders for synchronous checks in actions and timers (kept in step with every commit).
  const ordersRef = useRef<Order[]>(seedOrders);
  const nextNumber = useRef(NEXT_ORDER_NUMBER);
  const acceptTimers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  // Orders booked in this session walk the full demo journey (sample orders keep their snapshot).
  const sessionOrders = useRef(new Map<string, string>());
  const partnerTimers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  const commit = useCallback((next: Order[]) => {
    ordersRef.current = next;
    setOrders(next);
  }, []);

  /** Applies a lifecycle event if the contract allows it; returns the updated order or null. */
  const apply = useCallback(
    (id: string, event: OrderEvent, patch?: (o: Order) => Partial<Order>): Order | null => {
      const order = ordersRef.current.find(o => o.id === id);
      const status = order ? nextStatus(order.status, event) : null;
      if (!order || !status) return null;
      const updated: Order = { ...order, ...patch?.(order), status };
      commit(ordersRef.current.map(o => (o.id === id ? updated : o)));
      return updated;
    },
    [commit],
  );

  const getOrder = useCallback((id: string) => orders.find(o => o.id === id), [orders]);

  const createBooking = useCallback(
    (draft: BookingDraft, context?: BookingContext) => {
      const order = buildBookingOrder(draft, nextNumber.current, nowStamp(), context);
      if (!order) return null;
      nextNumber.current += 1;
      sessionOrders.current.set(order.id, order.details.split(' · ')[0]);
      commit([order, ...ordersRef.current]);
      return order.id;
    },
    [commit],
  );

  const payForOrder = useCallback(
    (id: string) =>
      apply(id, { type: 'customerPay' }, () => ({
        paidOn: nowStamp(),
        transactionId: `T26${Date.now().toString().slice(-11)}`,
        readyBy: 'in 3–4 days',
      })) !== null,
    [apply],
  );

  const confirmDelivery = useCallback(
    (id: string) => apply(id, { type: 'customerConfirmDelivery' }, () => ({ deliveredOn: nowStamp() })) !== null,
    [apply],
  );

  const cancelOrder = useCallback(
    (id: string) => apply(id, { type: 'customerCancel' }, () => ({ cancelledOn: nowStamp() })) !== null,
    [apply],
  );

  const rateOrder = useCallback(
    (id: string) => commit(ordersRef.current.map(o => (o.id === id ? { ...o, rated: true } : o))),
    [commit],
  );

  // Demo (until the backend pushes events): the boutique accepts every new request after a short wait.
  useEffect(() => {
    const timers = acceptTimers.current;
    const requested = new Set(orders.filter(o => o.status === 'request').map(o => o.id));
    timers.forEach((timer, id) => {
      if (!requested.has(id)) {
        clearTimeout(timer);
        timers.delete(id);
      }
    });
    requested.forEach(id => {
      if (timers.has(id)) return;
      timers.set(
        id,
        setTimeout(() => {
          timers.delete(id);
          const accepted = apply(id, { type: 'partnerAccept' });
          if (accepted) {
            showSnackbar({
              message: `${accepted.boutique} accepted your booking · visit ${accepted.visit.date}, ${accepted.visit.time}`,
              type: 'success',
            });
          }
        }, DEMO_PARTNER_ACCEPTS_AFTER_MS),
      );
    });
  }, [orders, apply, showSnackbar]);

  // Demo (session bookings only): the tailor visits & measures, then works through the stages and hands over.
  useEffect(() => {
    const timers = partnerTimers.current;
    const due = new Map<string, Order>();
    orders.forEach(o => {
      if (sessionOrders.current.has(o.id) && demoPartnerStep(o.status)) due.set(`${o.id}:${o.status}`, o);
    });
    timers.forEach((timer, key) => {
      if (!due.has(key)) {
        clearTimeout(timer);
        timers.delete(key);
      }
    });
    due.forEach((order, key) => {
      const step = demoPartnerStep(order.status);
      if (timers.has(key) || !step) return;
      timers.set(
        key,
        setTimeout(() => {
          timers.delete(key);
          const updated = apply(order.id, step.event, o => {
            if (step.event.type === 'partnerSubmitMeasurements') {
              return { measurements: demoVisitMeasurements(o, sessionOrders.current.get(o.id) ?? 'Me') };
            }
            if (step.event.type === 'partnerHandover') {
              return { deliveryAgent: 'Ramesh', deliveryEtaMins: 20, outForDeliveryAt: nowStamp() };
            }
            return {};
          });
          if (!updated) return;
          if (updated.status === 'awaitingPayment') {
            showSnackbar({
              message: `${updated.tailor.name} took your measurements · pay ${formatINR(orderTotal(updated))} to start stitching`,
              type: 'success',
            });
          } else if (updated.status === 'outForDelivery') {
            showSnackbar({ message: `#${updated.id} is out for delivery · arriving in ~20 mins`, type: 'success' });
          }
        }, step.afterMs),
      );
    });
  }, [orders, apply, showSnackbar]);

  useEffect(() => {
    const accept = acceptTimers.current;
    const partner = partnerTimers.current;
    return () => {
      [accept, partner].forEach(timers => {
        timers.forEach(clearTimeout);
        timers.clear();
      });
    };
  }, []);

  const value = useMemo(
    () => ({ orders, getOrder, createBooking, payForOrder, confirmDelivery, cancelOrder, rateOrder }),
    [orders, getOrder, createBooking, payForOrder, confirmDelivery, cancelOrder, rateOrder],
  );

  return <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>;
}

export function useOrders(): OrdersContextValue {
  const ctx = useContext(OrdersContext);
  if (!ctx) throw new Error('useOrders must be used inside <OrdersProvider>');
  return ctx;
}

/** Looks up an order by id, falling back to the first order (keeps deep links safe). */
export function useOrder(id?: string): Order {
  const { orders, getOrder } = useOrders();
  return (id ? getOrder(id) : undefined) ?? orders[0];
}
