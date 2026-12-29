import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useDispatch } from 'react-redux';
import { useSnackbar } from '../components/feedback';
import { MEASUREMENT_FIELDS, withdrawBlock, type PersonMeasurement, type WorkStatus } from '../contract';
import { sampleWallet, seedTransactions } from '../data/money';
import { today } from '../data/partner';
import { navigationRef } from '../navigation/navigationRef';
import { api, useCheckVisitCodeMutation, useOrderActionMutation, useWithdrawMutation, type PartnerOrderAction } from '../services/api/api';
import { failureMessage } from '../services/api/baseQuery';
import { formatINR } from '../utils/format';
import { fabricNoteOf, toVendorOrder } from '../utils/orderView';
import { needsQuote } from '../utils/orders';
import { bankLine, toWallet, type Wallet } from '../utils/walletView';
import type { FabricDetails, Transaction, VendorOrder } from '../types/models';
import { usePartner } from './PartnerProvider';

/** How a withdrawal went: the sentence for the snackbar. `noBank` → open the bank form. */
export type WithdrawResult = { ok: true; amount: number; message: string } | { ok: false; reason: 'empty' | 'limit' | 'noBank' | 'failed'; message: string };
/** Who takes a finished order to the customer: the tailor, or one of our delivery partners. */
export type Handover = { by: 'self' } | { by: 'agent'; agentId: string };

/**
 * Partner actions. Each goes to the server, which moves the order with the contract's `nextStatus`;
 * the order it sends back replaces the one shown. When an action isn't allowed (the order moved on,
 * the deposit is due…) it resolves to false and the snackbar shows the server's reason.
 */
type OrdersContextValue = {
  orders: VendorOrder[];
  /** The orders are loading for the first time after login. */
  loading: boolean;
  /** The wallet (from the API once approved; the sample before login). */
  wallet: Wallet;
  /** The wallet is loading for the first time after login (its numbers are not known yet). */
  walletLoading: boolean;
  /** The sample history before login (signed in, the Money screen loads it page by page). */
  transactions: Transaction[];
  getOrder: (id: string) => VendorOrder | undefined;
  acceptOrder: (id: string) => Promise<boolean>;
  /** Declines a request; the customer sees the reason. */
  rejectOrder: (id: string, reason: string) => Promise<boolean>;
  /** Checks the customer's visit code at the door ("TV1024" or the digits). */
  verifyVisitCode: (id: string, code: string) => Promise<boolean>;
  /**
   * Every person's measurements from the visit and the fabric → stored on the order (the customer
   * sees them in her app) and she is asked to pay the advance. `quotes` holds the tailor's design
   * charge per item (custom / bridal designs only; 0 for the rest). Stitching starts after the advance.
   */
  submitMeasurements: (id: string, code: string, fabric: FabricDetails, people: PersonMeasurement[], quotes?: number[]) => Promise<boolean>;
  remindPayment: (id: string) => void;
  setWorkStage: (id: string, stage: WorkStatus) => Promise<boolean>;
  /** Hands the order over; the customer pays the balance (online, or cash when the admin allows it) and confirms. */
  handOver: (id: string, handover: Handover) => Promise<boolean>;
  /** Asks for the whole wallet in the partner's bank, within the admin's weekly limit. */
  withdraw: () => Promise<WithdrawResult>;
};

const OrdersContext = createContext<OrdersContextValue | null>(null);

/** Opening another screen re-loads the orders when they are older than this (never on a timer). */
export const ORDERS_FRESH_MS = 30_000;
const NO_ORDERS: VendorOrder[] = [];
/** Signed in, before the wallet has loaded. */
const EMPTY_WALLET: Wallet = { balance: 0, todayEarnings: 0, monthEarnings: 0, monthCommission: 0, monthOrders: 0, withdrawalsThisWeek: 0, withdrawalsPerWeek: 0, resetsOn: '', processing: 0, months: [], bank: null };

/**
 * The boutique's tailoring orders from the API (GET /partner/orders) once it is logged in and
 * approved; loaded again when the app comes back to the foreground, on pull-to-refresh (ConfigSync)
 * or when the partner opens another screen and the list is 30 s old — never on a timer. This
 * provider is the only subscriber. The wallet (GET /partner/wallet) loads with them, on the same
 * triggers, and again when an order is delivered. Dress sales (Phase 7) are in ProductsProvider.
 */
export function OrdersProvider({ children }: { children: ReactNode }) {
  const { showSnackbar } = useSnackbar();
  const { signedIn, status } = usePartner();
  const dispatch = useDispatch();
  const live = signedIn && status === 'approved';
  const query = api.endpoints.listOrders.useQuery(undefined, { skip: !live, refetchOnFocus: true });
  const [act] = useOrderActionMutation();
  const [checkCode] = useCheckVisitCodeMutation();
  const { refetch } = query;
  const walletQuery = api.endpoints.getWallet.useQuery(undefined, { skip: !live, refetchOnFocus: true });
  const [requestWithdrawal] = useWithdrawMutation();
  const { bank } = usePartner();
  const [sample, setSample] = useState<Wallet>(() => sampleWallet(bank));
  const [transactions, setTransactions] = useState<Transaction[]>(seedTransactions);
  const wallet = useMemo<Wallet>(() => (live ? (walletQuery.data ? toWallet(walletQuery.data) : EMPTY_WALLET) : { ...sample, bank }), [live, walletQuery.data, sample, bank]);

  const fail = useCallback((e: unknown) => showSnackbar({ message: failureMessage(e), type: 'error' }), [showSnackbar]);

  // One snackbar when the list can't be loaded (an ended login is handled by PartnerProvider).
  const loadError = query.error && !['session_expired', 'account_blocked', 'unauthorized'].includes((query.error as { code?: string }).code ?? '') ? query.error : undefined;
  const loadFailed = !!loadError;
  useEffect(() => {
    if (loadFailed) fail(loadError);
    // Once per failure, not on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadFailed]);

  // Opening another screen: load again when the list failed or is 30 s old.
  const refetchWallet = walletQuery.refetch;
  const latest = useRef({ live, failed: loadFailed, at: query.fulfilledTimeStamp, walletAt: walletQuery.fulfilledTimeStamp });
  latest.current = { live, failed: loadFailed, at: query.fulfilledTimeStamp, walletAt: walletQuery.fulfilledTimeStamp };
  useEffect(
    () =>
      navigationRef.addListener('state', () => {
        const { live: on, failed, at, walletAt } = latest.current;
        if (on && (failed || (at !== undefined && Date.now() - at > ORDERS_FRESH_MS))) refetch();
        if (on && walletAt !== undefined && Date.now() - walletAt > ORDERS_FRESH_MS) refetchWallet();
      }),
    [refetch, refetchWallet],
  );

  const orders = useMemo(() => {
    const items = live ? query.data?.items : undefined;
    if (!items) return NO_ORDERS;
    // Her other orders with this boutique ("3 past orders").
    const count = new Map<string, number>();
    items.forEach(v => count.set(v.customer.id, (count.get(v.customer.id) ?? 0) + 1));
    return items.map(v => toVendorOrder(v, (count.get(v.customer.id) ?? 1) - 1));
  }, [live, query.data]);
  const ordersRef = useRef(orders);
  ordersRef.current = orders;

  // A newly delivered order put its earning in the wallet: load the wallet (and its history) again.
  const delivered = useMemo(() => orders.filter(o => o.stage === 'delivered').length, [orders]);
  const deliveredBefore = useRef<number | null>(null);
  const ordersLoaded = live && !!query.data;
  useEffect(() => {
    // Counted from the first list on: the orders already delivered then are in the wallet already.
    if (!ordersLoaded) {
      deliveredBefore.current = null;
      return;
    }
    const before = deliveredBefore.current;
    deliveredBefore.current = delivered;
    if (before !== null && delivered > before) dispatch(api.util.invalidateTags(['Wallet']));
  }, [ordersLoaded, delivered, dispatch]);

  const getOrder = useCallback((id: string) => orders.find(o => o.id === id), [orders]);

  const run = useCallback(
    async (args: PartnerOrderAction) => {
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

  const acceptOrder = useCallback((id: string) => run({ id, action: 'accept' }), [run]);
  const rejectOrder = useCallback((id: string, reason: string) => run({ id, action: 'reject', reason }), [run]);

  const verifyVisitCode = useCallback(
    async (id: string, code: string) => {
      try {
        await checkCode({ id, code }).unwrap();
        return true;
      } catch (e) {
        fail(e);
        return false;
      }
    },
    [checkCode, fail],
  );

  const submitMeasurements = useCallback(
    (id: string, code: string, fabric: FabricDetails, people: PersonMeasurement[], quotes: number[] = []) => {
      const order = ordersRef.current.find(o => o.id === id);
      const priced = Object.fromEntries((order?.items ?? []).flatMap((item, i) => (needsQuote(item) && item.id ? [[item.id, quotes[i] ?? 0]] : [])));
      return run({
        id,
        action: 'measurements',
        code,
        people: people.map(p => ({ person: p.person.trim(), values: MEASUREMENT_FIELDS.map((_, i) => (Number.isFinite(p.values[i]) ? p.values[i]! : null)) })),
        fabricNote: fabricNoteOf(fabric) || null,
        ...(Object.keys(priced).length ? { quotes: priced } : {}),
      });
    },
    [run],
  );

  const remindPayment = useCallback(
    (id: string) => {
      const order = ordersRef.current.find(o => o.id === id);
      if (order) showSnackbar({ message: `Payment reminder sent to ${order.customer.firstName}`, type: 'info' });
    },
    [showSnackbar],
  );

  const setWorkStage = useCallback((id: string, stage: WorkStatus) => run({ id, action: 'stage', status: stage }), [run]);
  const handOver = useCallback((id: string, handover: Handover) => run({ id, action: 'handover', ...handover }), [run]);

  const walletRef = useRef(wallet);
  walletRef.current = wallet;
  const withdrawing = useRef(false);

  const withdraw = useCallback(async (): Promise<WithdrawResult> => {
    const current = walletRef.current;
    const amount = current.balance;
    const times = (n: number) => (n === 1 ? 'once' : `${n} times`);
    const blocked = withdrawBlock(current);
    if (blocked === 'empty') return { ok: false, reason: 'empty', message: 'There’s nothing in your wallet to withdraw yet.' };
    if (blocked === 'noBank') return { ok: false, reason: 'noBank', message: 'Add your bank account first · we pay withdrawals only to your own account.' };
    if (blocked === 'limit') return { ok: false, reason: 'limit', message: `You can withdraw ${times(current.withdrawalsPerWeek)} a week · next from ${current.resetsOn}.` };
    if (live) {
      if (withdrawing.current) return { ok: false, reason: 'failed', message: 'Your withdrawal is on its way…' };
      withdrawing.current = true;
      try {
        const res = await requestWithdrawal({}).unwrap();
        return { ok: true, amount: res.withdrawal.amount, message: res.message ?? `Withdrawal of ${res.withdrawal.amount} requested.` };
      } catch (e) {
        return { ok: false, reason: 'failed', message: failureMessage(e) };
      } finally {
        withdrawing.current = false;
      }
    }
    const next = { ...current, balance: 0, withdrawalsThisWeek: current.withdrawalsThisWeek + 1, processing: current.processing + amount };
    walletRef.current = next;
    setSample(next);
    setTransactions(prev => [
      { id: `t-withdraw-${prev.length}`, kind: 'payout', title: 'Withdrawal', subtitle: `${today.label} · Processing`, amount: -amount },
      ...prev,
    ]);
    return { ok: true, amount, message: `Withdrawal of ${formatINR(amount)} requested · reaches ${bankLine(current.bank)} in 1–2 working days.` };
  }, [live, requestWithdrawal]);

  const loading = live && query.isLoading;
  const walletLoading = live && walletQuery.isLoading;
  const value = useMemo(
    () => ({
      orders,
      loading,
      walletLoading,
      wallet,
      transactions,
      getOrder,
      acceptOrder,
      rejectOrder,
      verifyVisitCode,
      submitMeasurements,
      remindPayment,
      setWorkStage,
      handOver,
      withdraw,
    }),
    [orders, loading, walletLoading, wallet, transactions, getOrder, acceptOrder, rejectOrder, verifyVisitCode, submitMeasurements, remindPayment, setWorkStage, handOver, withdraw],
  );

  return <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>;
}

export function useOrders(): OrdersContextValue {
  const ctx = useContext(OrdersContext);
  if (!ctx) throw new Error('useOrders must be used inside <OrdersProvider>');
  return ctx;
}
