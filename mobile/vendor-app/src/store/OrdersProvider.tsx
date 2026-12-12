import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useSnackbar } from '../components/feedback';
import {
  DEMO_CUSTOMER_CONFIRMS_AFTER_MS,
  DEMO_CUSTOMER_PAYS_AFTER_MS,
  WORK_PROGRESS,
  isCompleteMeasurement,
  isValidVisitCode,
  nextStatus,
  type OrderEvent,
  type PersonMeasurement,
} from '../contract';
import { seedOrders } from '../data/orders';
import { seedTransactions, walletSeed } from '../data/money';
import { partner, today } from '../data/partner';
import { formatINR } from '../utils/format';
import { commissionOf, customerPaysOf, earningOf } from '../utils/orders';
import type { DeliveredBy, FabricDetails, Transaction, VendorOrder, WorkStage } from '../types/models';

type Wallet = typeof walletSeed;

/**
 * Partner actions. Every status change goes through the contract's `nextStatus`; an action
 * that isn't allowed in the order's current status changes nothing and returns `false`
 * (the calling screen shows the snackbar error).
 */
type OrdersContextValue = {
  orders: VendorOrder[];
  wallet: Wallet;
  transactions: Transaction[];
  getOrder: (id: string) => VendorOrder | undefined;
  acceptOrder: (id: string) => boolean;
  rejectOrder: (id: string) => boolean;
  /** Checks the customer's visit code (the digits after "TV"). */
  verifyVisitCode: (id: string, digits: string) => boolean;
  /**
   * Tailor has taken every person's measurements at the visit and collected the fabric →
   * the measurements are stored on the order (the customer sees them in her app) and she is
   * asked to pay the order amount. Stitching starts only after payment.
   * Returns false — nothing changes — when the order isn't at the visit stage (e.g. already
   * measured), or when the people don't match the items or aren't all complete.
   */
  submitMeasurements: (id: string, fabric: FabricDetails, people: PersonMeasurement[]) => boolean;
  remindPayment: (id: string) => void;
  setWorkStage: (id: string, stage: WorkStage) => boolean;
  /** Hands the order over and asks the customer to confirm receipt in their app. */
  requestDeliveryConfirmation: (id: string, by: DeliveredBy) => boolean;
  /** Moves the whole available balance to the partner's bank. Returns the amount withdrawn. */
  withdraw: () => number;
};

const OrdersContext = createContext<OrdersContextValue | null>(null);

const stamp = (time = 'now') => `${today.label} · ${time}`;

/**
 * In-memory order store with sample data (UI-only phase).
 * When the backend lands, swap these actions for API calls — screens stay unchanged.
 * Until then the customer's side (paying after the tailor's measurements, confirming delivery) is
 * simulated after the contract's demo delays.
 */
export function OrdersProvider({ children }: { children: ReactNode }) {
  const { showSnackbar } = useSnackbar();
  const [orders, setOrders] = useState<VendorOrder[]>(seedOrders);
  const [wallet, setWallet] = useState<Wallet>(walletSeed);
  const [transactions, setTransactions] = useState<Transaction[]>(seedTransactions);
  // Latest orders, also updated synchronously by `transition` so back-to-back actions see each other.
  const ordersRef = useRef(orders);
  ordersRef.current = orders;

  // Pending demo timers, cleared on unmount.
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = useCallback((ms: number, fn: () => void) => {
    timers.current.push(setTimeout(fn, ms));
  }, []);

  /**
   * Applies a lifecycle event to an order. Returns the updated order, or `null` when the
   * contract doesn't allow the event in the order's current status (nothing changes).
   */
  const transition = useCallback(
    (id: string, event: OrderEvent, patch?: (o: VendorOrder) => Partial<VendorOrder>): VendorOrder | null => {
      const order = ordersRef.current.find(o => o.id === id);
      const stage = order ? nextStatus(order.stage, event) : null;
      if (!order || !stage) return null;
      const updated: VendorOrder = { ...order, ...patch?.(order), stage };
      const next = ordersRef.current.map(o => (o.id === id ? updated : o));
      ordersRef.current = next;
      setOrders(next);
      return updated;
    },
    [],
  );

  const getOrder = useCallback((id: string) => orders.find(o => o.id === id), [orders]);

  const acceptOrder = useCallback(
    (id: string) => !!transition(id, { type: 'partnerAccept' }, () => ({ respondMins: undefined })),
    [transition],
  );

  const rejectOrder = useCallback(
    (id: string) => !!transition(id, { type: 'partnerReject' }, () => ({ respondMins: undefined })),
    [transition],
  );

  const verifyVisitCode = useCallback((id: string, digits: string) => {
    const order = ordersRef.current.find(o => o.id === id);
    return !!order && isValidVisitCode(order.id, digits);
  }, []);

  /** Demo: the customer pays the full bill in their app. */
  const markPaid = useCallback(
    (id: string) => {
      const order = transition(id, { type: 'customerPay' }, () => ({
        progress: WORK_PROGRESS.fabricCollected.progress,
        paidAt: stamp(),
      }));
      if (order) {
        showSnackbar({ message: `${order.customer.firstName} paid ${formatINR(customerPaysOf(order))} · start stitching`, type: 'success' });
      }
    },
    [transition, showSnackbar],
  );

  const submitMeasurements = useCallback(
    (id: string, fabric: FabricDetails, people: PersonMeasurement[]) => {
      const current = ordersRef.current.find(o => o.id === id);
      // Measured once only; one complete person per item.
      if (!current || current.measurements) return false;
      if (people.length !== current.items.length || !people.every(isCompleteMeasurement)) return false;
      const order = transition(id, { type: 'partnerSubmitMeasurements' }, () => ({
        fabric,
        measurements: {
          takenBy: partner.ownerName,
          takenOn: stamp('4:30 PM'),
          people: people.map(p => ({ person: p.person.trim(), values: [...p.values] })),
        },
        progress: 5,
      }));
      if (order) later(DEMO_CUSTOMER_PAYS_AFTER_MS, () => markPaid(id));
      return !!order;
    },
    [transition, later, markPaid],
  );

  const remindPayment = useCallback(
    (id: string) => {
      const order = ordersRef.current.find(o => o.id === id);
      if (order) showSnackbar({ message: `Payment reminder sent to ${order.customer.firstName}`, type: 'info' });
    },
    [showSnackbar],
  );

  const setWorkStage = useCallback(
    (id: string, stage: WorkStage) =>
      !!transition(id, { type: 'partnerSetWorkStatus', status: stage }, () => ({ progress: WORK_PROGRESS[stage].progress })),
    [transition],
  );

  /** Demo: the customer confirms delivery in their app (nothing is paid on delivery). */
  const markDelivered = useCallback(
    (id: string) => {
      const order = transition(id, { type: 'customerConfirmDelivery' }, () => ({
        deliveredAt: stamp('5:32 PM'),
        review: { rating: 4.5, text: 'Excellent stitching, perfect fitting!', tags: ['Perfect fit', 'Neat finishing'] },
      }));
      if (!order) return;
      const earning = earningOf(order);
      setWallet(w => ({
        ...w,
        balance: w.balance + earning,
        todayEarnings: w.todayEarnings + earning,
        monthEarnings: w.monthEarnings + earning,
        monthCommission: w.monthCommission + commissionOf(order),
        monthOrders: w.monthOrders + 1,
      }));
      setTransactions(prev => [
        { id: `t-${order.id}`, kind: 'earning', title: `#${order.id} · ${order.customer.name}`, subtitle: `${today.label} · ${order.title}`, amount: earning },
        ...prev,
      ]);
      showSnackbar({ message: `${order.customer.firstName} confirmed delivery · +${formatINR(earning)}`, type: 'success' });
    },
    [transition, showSnackbar],
  );

  const requestDeliveryConfirmation = useCallback(
    (id: string, by: DeliveredBy) => {
      const order = transition(id, { type: 'partnerHandover' }, () => ({ deliveredBy: by }));
      if (order) later(DEMO_CUSTOMER_CONFIRMS_AFTER_MS, () => markDelivered(id));
      return !!order;
    },
    [transition, later, markDelivered],
  );

  const walletRef = useRef(wallet);
  walletRef.current = wallet;

  const withdraw = useCallback(() => {
    const amount = walletRef.current.balance;
    if (amount <= 0) return 0;
    setWallet(w => ({ ...w, balance: 0 }));
    setTransactions(prev => [
      { id: `t-withdraw-${prev.length}`, kind: 'payout', title: 'Withdrawal', subtitle: `${today.label} · to ${partner.bank.name.split(' ')[0]}`, amount: -amount },
      ...prev,
    ]);
    return amount;
  }, []);

  const value = useMemo(
    () => ({
      orders,
      wallet,
      transactions,
      getOrder,
      acceptOrder,
      rejectOrder,
      verifyVisitCode,
      submitMeasurements,
      remindPayment,
      setWorkStage,
      requestDeliveryConfirmation,
      withdraw,
    }),
    [orders, wallet, transactions, getOrder, acceptOrder, rejectOrder, verifyVisitCode, submitMeasurements, remindPayment, setWorkStage, requestDeliveryConfirmation, withdraw],
  );

  return <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>;
}

export function useOrders(): OrdersContextValue {
  const ctx = useContext(OrdersContext);
  if (!ctx) throw new Error('useOrders must be used inside <OrdersProvider>');
  return ctx;
}

/** Looks up an order by id, falling back to the first order (keeps deep links safe). */
export function useOrder(id?: string): VendorOrder {
  const { orders, getOrder } = useOrders();
  return (id ? getOrder(id) : undefined) ?? orders[0];
}
