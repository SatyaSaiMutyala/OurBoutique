import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useSnackbar } from '../components/feedback';
import {
  DEMO_CUSTOMER_CONFIRMS_AFTER_MS,
  DEMO_CUSTOMER_PAYS_AFTER_MS,
  WORK_PROGRESS,
  isCompleteMeasurement,
  isValidVisitCode,
  nextStatus,
  shopEarning,
  type BalanceMethod,
  type OrderEvent,
  type PersonMeasurement,
} from '../contract';
import { seedOrders } from '../data/orders';
import { seedTransactions, walletSeed } from '../data/money';
import { partner, today } from '../data/partner';
import { formatINR } from '../utils/format';
import { advanceOf, balanceOf, commissionOf, needsQuote, walletCreditOf } from '../utils/orders';
import type { DeliveredBy, FabricDetails, ProductOrder, Transaction, VendorOrder, WorkStage } from '../types/models';

type Wallet = typeof walletSeed;

export type WithdrawResult = { ok: true; amount: number } | { ok: false; reason: 'empty' | 'limit' };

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
   * asked to pay the advance. Stitching starts only after the advance.
   * `quotes` holds the tailor's design charge per item (custom / bridal designs only; 0 for the rest).
   * Returns false — nothing changes — when the order isn't at the visit stage (e.g. already
   * measured), when the people don't match the items or aren't all complete, or a custom design has no price.
   */
  submitMeasurements: (id: string, fabric: FabricDetails, people: PersonMeasurement[], quotes?: number[]) => boolean;
  remindPayment: (id: string) => void;
  setWorkStage: (id: string, stage: WorkStage) => boolean;
  /**
   * Hands the order over and asks the customer to confirm receipt in their app. The balance is
   * paid online in the app, or in cash to whoever delivers (only when the admin allows cash).
   */
  requestDeliveryConfirmation: (id: string, by: DeliveredBy, balanceMethod: BalanceMethod) => boolean;
  /** Credits a delivered ready-made dress (your price × qty; the commission was added on top for the customer). Returns the earning. */
  creditSale: (sale: ProductOrder) => number;
  /** Moves the whole wallet to the partner's bank, within the admin's weekly limit. */
  withdraw: () => WithdrawResult;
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

  /** Demo: the customer pays the advance in their app. */
  const markPaid = useCallback(
    (id: string) => {
      const order = transition(id, { type: 'customerPay' }, () => ({
        progress: WORK_PROGRESS.fabricCollected.progress,
        paidAt: stamp(),
      }));
      if (order) {
        showSnackbar({ message: `${order.customer.firstName} paid the ${formatINR(advanceOf(order))} advance · start stitching`, type: 'success' });
      }
    },
    [transition, showSnackbar],
  );

  const submitMeasurements = useCallback(
    (id: string, fabric: FabricDetails, people: PersonMeasurement[], quotes: number[] = []) => {
      const current = ordersRef.current.find(o => o.id === id);
      // Measured once only; one complete person per item.
      if (!current || current.measurements) return false;
      if (people.length !== current.items.length || !people.every(isCompleteMeasurement)) return false;
      // Every custom design gets the tailor's price before the customer is asked to pay.
      if (current.items.some((item, i) => needsQuote(item) && !(quotes[i] > 0))) return false;
      const order = transition(id, { type: 'partnerSubmitMeasurements' }, o => ({
        items: o.items.map((item, i) =>
          needsQuote(item) && item.design
            ? { ...item, price: item.price + quotes[i], design: { ...item.design, charge: quotes[i] } }
            : item,
        ),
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

  /** Adds a finished sale to the wallet and the transactions list. */
  const credit = useCallback((sale: { id: string; customer: string; title: string; earning: number; commission: number }) => {
    setWallet(w => ({
      ...w,
      balance: w.balance + sale.earning,
      todayEarnings: w.todayEarnings + sale.earning,
      monthEarnings: w.monthEarnings + sale.earning,
      monthCommission: w.monthCommission + sale.commission,
      monthOrders: w.monthOrders + 1,
    }));
    setTransactions(prev => [
      { id: `t-${sale.id}`, kind: 'earning', title: `#${sale.id} · ${sale.customer}`, subtitle: `${today.label} · ${sale.title}`, amount: sale.earning },
      ...prev,
    ]);
  }, []);

  const creditSale = useCallback(
    (sale: ProductOrder) => {
      const earning = shopEarning(sale.unitPrice, sale.qty);
      credit({ id: sale.id, customer: sale.customer.name, title: sale.productName, earning, commission: sale.total - earning });
      return earning;
    },
    [credit],
  );

  /**
   * Demo: the customer pays the balance online (unless it was cash) and confirms delivery in
   * their app → the wallet gets the earning, minus a cash balance the partner already holds.
   */
  const markDelivered = useCallback(
    (id: string) => {
      const order = transition(id, { type: 'customerConfirmDelivery' }, o => ({
        deliveredAt: stamp('5:32 PM'),
        balance: { method: o.balance?.method ?? 'online', paidAt: o.balance?.paidAt ?? stamp('5:31 PM') },
        review: { rating: 4.5, text: 'Excellent stitching, perfect fitting!', tags: ['Perfect fit', 'Neat finishing'] },
      }));
      if (!order) return;
      const earning = walletCreditOf(order);
      credit({ id: order.id, customer: order.customer.name, title: order.title, earning, commission: commissionOf(order) });
      showSnackbar({ message: `${order.customer.firstName} confirmed delivery · +${formatINR(earning)} to your wallet`, type: 'success' });
    },
    [transition, showSnackbar, credit],
  );

  const requestDeliveryConfirmation = useCallback(
    (id: string, by: DeliveredBy, balanceMethod: BalanceMethod) => {
      const order = transition(id, { type: 'partnerHandover' }, () => ({
        deliveredBy: by,
        // Cash is collected at the door now; an online balance is paid in the app when she confirms.
        balance: { method: balanceMethod, paidAt: balanceMethod === 'cash' ? stamp() : undefined },
      }));
      if (order) {
        showSnackbar({
          message:
            balanceMethod === 'cash'
              ? `Collect ${formatINR(balanceOf(order))} cash · ${order.customer.firstName} confirms in her app`
              : `${order.customer.firstName} pays ${formatINR(balanceOf(order))} in her app and confirms`,
          type: 'info',
        });
        later(DEMO_CUSTOMER_CONFIRMS_AFTER_MS, () => markDelivered(id));
      }
      return !!order;
    },
    [transition, later, markDelivered, showSnackbar],
  );

  const walletRef = useRef(wallet);
  walletRef.current = wallet;

  const withdraw = useCallback((): WithdrawResult => {
    const current = walletRef.current;
    const amount = current.balance;
    if (amount <= 0) return { ok: false, reason: 'empty' };
    if (current.withdrawalsThisWeek >= current.withdrawalsPerWeek) return { ok: false, reason: 'limit' };
    const next = { ...current, balance: 0, withdrawalsThisWeek: current.withdrawalsThisWeek + 1 };
    walletRef.current = next;
    setWallet(next);
    setTransactions(prev => [
      { id: `t-withdraw-${prev.length}`, kind: 'payout', title: 'Withdrawal', subtitle: `${today.label} · to ${partner.bank.name.split(' ')[0]}`, amount: -amount },
      ...prev,
    ]);
    return { ok: true, amount };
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
      creditSale,
      withdraw,
    }),
    [orders, wallet, transactions, getOrder, acceptOrder, rejectOrder, verifyVisitCode, submitMeasurements, remindPayment, setWorkStage, requestDeliveryConfirmation, creditSale, withdraw],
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
