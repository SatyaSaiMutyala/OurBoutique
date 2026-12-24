/**
 * Admin actions that touch more than one part of the data (orders ↔ wallets ↔ payments).
 * Each one says what happened in the snackbar, which also writes the activity log.
 * When the backend lands, each becomes one API call and the response replaces this logic.
 */
import { walletCredit, type BalanceMethod, type OrderStatus } from '../contract';
import type { DressOrder } from '../types/models';
import { inr, nowIso } from '../utils/format';
import { dressOrderTotal, ORDER_STATUS_LABEL, paidOnline, quoteOf } from '../utils/orders';
import type { AppDispatch, RootState } from './index';
import { adjustWallet } from './slices/boutiques';
import { restock, setDressOrderStatus } from './slices/dresses';
import { addPayment, payWithdrawal, rejectWithdrawal } from './slices/money';
import { setBalance, setOrderStatus } from './slices/orders';
import { notify } from './slices/ui';

type Thunk = (dispatch: AppDispatch, getState: () => RootState) => void;

const orderOf = (getState: () => RootState, id: string) => getState().orders.find(o => o.id === id);

/** Moves a tailoring order to any status (admin override). Delivered and cancelled have their own actions. */
export const changeOrderStatus =
  (id: string, status: OrderStatus): Thunk =>
  (dispatch, getState) => {
    const o = orderOf(getState, id);
    if (!o || o.status === status) return;
    const patch = status === 'fabricCollected' && !o.advancePaidOn ? { advancePaidOn: nowIso(), advanceMethod: 'Marked by admin' } : undefined;
    dispatch(setOrderStatus({ id, status, patch }));
    if (patch) {
      dispatch(addPayment({ id: `P-${id}-A`, orderId: id, customerName: o.customerName, kind: 'advance', method: 'Marked by admin', amount: quoteOf(o).advance, on: nowIso(), cash: false }));
    }
    dispatch(notify({ message: `${id} moved to “${ORDER_STATUS_LABEL[status]}”` }));
  };

/** Records the balance at delivery (online payment or cash collected). */
export const markBalancePaid =
  (id: string, method: BalanceMethod): Thunk =>
  (dispatch, getState) => {
    const o = orderOf(getState, id);
    if (!o) return;
    const amount = quoteOf(o).balance;
    dispatch(setBalance({ id, balance: { method, paidOn: nowIso() } }));
    dispatch(
      addPayment({ id: `P-${id}-B`, orderId: id, customerName: o.customerName, kind: 'balance', method: method === 'cash' ? 'Cash at delivery' : 'Online', amount, on: nowIso(), cash: method === 'cash' }),
    );
    dispatch(notify({ message: `${id}: balance ${inr(amount)} ${method === 'cash' ? 'collected in cash' : 'paid online'}` }));
  };

/** Delivered: the boutique's wallet gets its earning (minus the cash it already holds). */
export const deliverOrder =
  (id: string): Thunk =>
  (dispatch, getState) => {
    const o = orderOf(getState, id);
    if (!o || !o.balance?.paidOn) return;
    const credit = walletCredit(quoteOf(o), o.balance.method);
    dispatch(setOrderStatus({ id, status: 'delivered', patch: { deliveredOn: nowIso() } }));
    dispatch(adjustWallet({ id: o.boutiqueId, amount: credit }));
    dispatch(notify({ message: `${id} delivered · ${inr(credit)} added to the boutique’s wallet` }));
  };

/** Cancels a tailoring order; anything paid online is refunded. */
export const cancelOrder =
  (id: string, reason: string): Thunk =>
  (dispatch, getState) => {
    const o = orderOf(getState, id);
    if (!o) return;
    const refund = paidOnline(o);
    dispatch(setOrderStatus({ id, status: 'cancelled', patch: { cancelReason: reason, refunded: refund || undefined } }));
    if (refund) {
      dispatch(addPayment({ id: `P-${id}-R`, orderId: id, customerName: o.customerName, kind: 'refund', method: 'To original method', amount: -refund, on: nowIso(), cash: false }));
    }
    dispatch(notify({ message: refund ? `${id} cancelled · ${inr(refund)} refund sent to the customer` : `${id} cancelled · nothing was paid, so no refund`, severity: 'info' }));
  };

/* ─── Dress orders ───────────────────────────────────────────── */

const dressOrderOf = (getState: () => RootState, id: string) => getState().dresses.orders.find(o => o.id === id);

/** Each boutique in the order gets its own price × quantity. */
const creditBoutiques = (dispatch: AppDispatch, o: DressOrder) => {
  const byBoutique = new Map<string, number>();
  for (const l of o.lines) byBoutique.set(l.boutiqueId, (byBoutique.get(l.boutiqueId) ?? 0) + l.vendorPrice * l.qty);
  for (const [id, amount] of byBoutique) dispatch(adjustWallet({ id, amount }));
};

export const advanceDressOrder =
  (id: string): Thunk =>
  (dispatch, getState) => {
    const o = dressOrderOf(getState, id);
    if (!o) return;
    if (o.status === 'placed') {
      dispatch(setDressOrderStatus({ id, status: 'packed' }));
      dispatch(notify({ message: `${id} marked packed · ready for pickup` }));
    } else if (o.status === 'packed') {
      if (!o.agentId) {
        dispatch(notify({ message: `Assign a delivery partner to ${id} before marking it picked up`, severity: 'error' }));
        return;
      }
      dispatch(setDressOrderStatus({ id, status: 'shipped' }));
      dispatch(notify({ message: `${id} picked up · on the way` }));
    } else if (o.status === 'shipped') {
      dispatch(setDressOrderStatus({ id, status: 'delivered', patch: { deliveredOn: nowIso() } }));
      creditBoutiques(dispatch, o);
      dispatch(notify({ message: `${id} delivered · boutique wallets credited` }));
    }
  };

export const cancelDressOrder =
  (id: string): Thunk =>
  (dispatch, getState) => {
    const o = dressOrderOf(getState, id);
    if (!o || o.status === 'delivered' || o.status === 'cancelled') return;
    const total = dressOrderTotal(o);
    dispatch(setDressOrderStatus({ id, status: 'cancelled', patch: { refunded: total } }));
    for (const l of o.lines) dispatch(restock({ id: l.dressId, qty: l.qty }));
    dispatch(addPayment({ id: `P-${id}-R`, orderId: id, customerName: o.customerName, kind: 'refund', method: o.paidWith, amount: -total, on: nowIso(), cash: false }));
    dispatch(notify({ message: `${id} cancelled · ${inr(total)} refund sent · stock returned`, severity: 'info' }));
  };

/* ─── Withdrawals ────────────────────────────────────────────── */

/** The amount left the wallet when the boutique asked; paying only records the bank reference. */
export const approveWithdrawal =
  (id: string, reference: string): Thunk =>
  (dispatch, getState) => {
    const w = getState().money.withdrawals.find(x => x.id === id);
    if (!w || w.status !== 'requested') return;
    dispatch(payWithdrawal({ id, reference }));
    dispatch(notify({ message: `Withdrawal ${id} paid · ${inr(w.amount)} sent to the bank` }));
  };

/** Rejected: the amount goes back to the boutique's wallet. */
export const declineWithdrawal =
  (id: string, reason: string): Thunk =>
  (dispatch, getState) => {
    const w = getState().money.withdrawals.find(x => x.id === id);
    if (!w || w.status !== 'requested') return;
    dispatch(rejectWithdrawal({ id, reason }));
    dispatch(adjustWallet({ id: w.boutiqueId, amount: w.amount }));
    dispatch(notify({ message: `Withdrawal ${id} rejected · ${inr(w.amount)} back in the wallet`, severity: 'info' }));
  };
