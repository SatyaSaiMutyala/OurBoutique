import { useCallback, useMemo } from 'react';
import {
  PLATFORM_SETTINGS,
  canConfirmDelivery,
  canPayBalance,
  defaultDesignLevel,
  designLevelsOfItem,
  nextStatus,
  orderIdFor,
  piecePrice,
  profileMeasurements,
  rateCardOf,
  visitCodeFor,
  type CustomerStage,
  type OrderEvent,
} from '../contract';
import { FULL_SLOTS, REFERENCE_PHOTOS, VISIT_DAYS, VISIT_SLOTS } from '../data/booking';
import { findBoutique } from '../data/boutiques';
import { findCoupon } from '../data/coupons';
import { findLook } from '../data/looks';
import { visitAddressText } from '../data/user';
import type { Address, Boutique, Coupon, Order } from '../types/models';
import { customerStage } from '../utils/orders';
import { couponDiscount, designsLabel, hasQuoteAtVisit, quote, type CartLine, type Quote } from '../utils/pricing';
import { useStore } from './context';
import { useAddresses } from './shopHooks';
import type { BookingDraft } from './state';

/* ─── Auth ───────────────────────────────────────────────────── */

export function useAuth() {
  const { state, dispatch } = useStore();
  return {
    signedIn: state.signedIn,
    user: state.user,
    signIn: useCallback(() => dispatch({ type: 'signIn' }), [dispatch]),
    signOut: useCallback(() => dispatch({ type: 'signOut' }), [dispatch]),
  };
}

/* ─── Orders ─────────────────────────────────────────────────── */

const nowLabel = () => {
  const d = new Date();
  const time = d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase();
  return `Today · ${time}`;
};

/** Which order the "Track Order" nav opens: payment due → out for delivery → requested → visit → stitching. */
const SPOTLIGHT: CustomerStage[] = ['paymentDue', 'outForDelivery', 'requested', 'visitScheduled', 'stitching'];

export function useOrders() {
  const { state, dispatch } = useStore();
  const { orders } = state;

  /**
   * Applies a customer lifecycle event through the contract (`nextStatus`).
   * Returns false (and changes nothing) when the order's status does not allow it.
   */
  const apply = useCallback(
    (id: string, event: OrderEvent, patch?: Partial<Omit<Order, 'status'>>): boolean => {
      const order = orders.find(o => o.id === id);
      if (!order || !nextStatus(order.status, event)) return false;
      dispatch({ type: 'orders/event', id, event, patch });
      return true;
    },
    [dispatch, orders],
  );

  /** Customer pays the advance of the final bill (after the tailor measured at home) → fabric collected. */
  const payOrder = useCallback(
    (id: string, methodLabel: string) =>
      apply(id, { type: 'customerPay' }, { paidOn: nowLabel(), paidWith: methodLabel, transactionId: `T${Date.now()}` }),
    [apply],
  );

  /**
   * The balance, while the order is out for delivery: paid online now, or cash to the delivery
   * partner (only when the admin allows cash). Returns false when not allowed.
   */
  const payBalance = useCallback(
    (id: string, methodLabel: string, method: 'online' | 'cash' = 'online') => {
      const order = orders.find(o => o.id === id);
      if (!order || !canPayBalance(order.status) || order.balance?.paidOn) return false;
      if (method === 'cash' && !PLATFORM_SETTINGS.cashOnDelivery) return false;
      dispatch({
        type: 'orders/patch',
        id,
        patch: { balance: method === 'cash' ? { method } : { method, paidOn: nowLabel(), paidWith: methodLabel } },
      });
      return true;
    },
    [dispatch, orders],
  );

  /**
   * Customer received the outfit — confirm delivery and rate. Needs the balance settled first
   * (paid online, or cash chosen — then it is marked paid as she hands it over).
   * Rating an order that is already delivered only updates the rating/review.
   */
  const confirmDelivery = useCallback(
    (id: string, rating: number, review?: string) => {
      const order = orders.find(o => o.id === id);
      if (order?.status === 'delivered') {
        dispatch({ type: 'orders/patch', id, patch: { rating, review } });
        return true;
      }
      if (!order || !canConfirmDelivery(order.status, !!order.balance)) return false;
      const balance = order.balance?.method === 'cash' ? { ...order.balance, paidOn: nowLabel(), paidWith: 'Cash' } : order.balance;
      return apply(id, { type: 'customerConfirmDelivery' }, { deliveredOn: 'Today', rating, review, balance });
    },
    [apply, dispatch, orders],
  );

  /** Free cancellation while the booking is requested or accepted (nothing was charged). */
  const cancelOrder = useCallback((id: string) => apply(id, { type: 'customerCancel' }), [apply]);

  /**
   * Moves the home visit to another day / slot (`VISIT_DAYS` / `VISIT_SLOTS`) while the visit hasn't
   * happened yet (requested or accepted). Returns false when not allowed or the slot is full.
   */
  const rescheduleVisit = useCallback(
    (id: string, dayIndex: number, slotIndex: number) => {
      const order = orders.find(o => o.id === id);
      const day = VISIT_DAYS[dayIndex];
      const time = VISIT_SLOTS[slotIndex];
      if (!order || !canReschedule(order) || !day || !time || FULL_SLOTS.includes(slotIndex)) return false;
      dispatch({ type: 'orders/patch', id, patch: { visit: { ...order.visit, date: day.label, time } } });
      return true;
    },
    [dispatch, orders],
  );

  const getOrder = useCallback((id: string | undefined) => orders.find(o => o.id === id), [orders]);

  const spotlight = useMemo(() => {
    for (const stage of SPOTLIGHT) {
      const match = orders.find(o => customerStage(o) === stage);
      if (match) return match;
    }
    return orders[0];
  }, [orders]);

  return { orders, getOrder, spotlight, payOrder, payBalance, confirmDelivery, cancelOrder, rescheduleVisit };
}

/** The home visit can be moved until the tailor has visited (booking requested or accepted). */
export const canReschedule = (o: Pick<Order, 'status'>) => o.status === 'request' || o.status === 'accepted';

/* ─── Measurements ───────────────────────────────────────────── */

export type ProfileMeasurement = ReturnType<typeof profileMeasurements>[number];

/**
 * Account → My measurements: the latest values per person that tailors took at home visits
 * (contract `profileMeasurements` over the orders, newest first). Read-only for the customer.
 */
export function useProfileMeasurements(): ProfileMeasurement[] {
  const { state } = useStore();
  return useMemo(() => profileMeasurements(state.orders), [state.orders]);
}

/* ─── Booking ────────────────────────────────────────────────── */

export type BookingSummary = {
  boutique: Boutique;
  cart: CartLine[];
  itemCount: number;
  coupon: Coupon | undefined;
  quote: Quote;
  /** "Wed, 3 Dec · 4:00 PM" */
  visitLabel: string;
  /** Who the order is for at booking — the customer's first name ("Priya"); the tailor adds people at the visit. */
  peopleLabel: string;
  /** "As per reference photo" or "Design discussed at home visit". */
  designLabel: string;
  /** Design levels picked ("Medium Design"). */
  designLevelsLabel: string;
  /** A custom / bridal design is priced by the tailor at the visit (the estimate excludes it). */
  quoteAtVisit: boolean;
  /** Selected reference photo (look, upload or example), if any. */
  referenceImage: string | null;
  /** Saved address the tailor visits (the default one until the customer changes it). */
  address: Address | undefined;
  /** "Flat 302, Pearl Plaza, Road No. 36, Jubilee Hills" */
  visitAddress: string;
};

/** The booking's design line: the tailor finalises neck, sleeves etc. with the customer at the visit. */
export const designLabelFor = (referenceImage: string | null) =>
  referenceImage ? 'As per reference photo' : 'Design discussed at home visit';

export function useBooking() {
  const { state, dispatch } = useStore();
  const draft = state.booking;
  const { addresses } = useAddresses();

  const summary = useMemo<BookingSummary>(() => {
    const boutique = findBoutique(draft.boutiqueId) ?? findBoutique('sri-vani')!;
    const card = rateCardOf(boutique.id);
    const cart: CartLine[] = boutique.services
      .map(service => {
        const levelId = draft.designs[service.id] ?? defaultDesignLevel(service.id);
        const design = designLevelsOfItem(service.id).find(l => l.id === levelId);
        return { service, qty: draft.quantities[service.id] ?? 0, design, unit: piecePrice(card, service.id, design?.id) };
      })
      .filter(l => l.qty > 0);
    const coupon = draft.couponCode ? findCoupon(draft.couponCode) : undefined;
    const look = findLook(draft.referenceLookId);
    const address = addresses.find(a => a.id === draft.addressId) ?? addresses.find(a => a.isDefault) ?? addresses[0];
    const referenceImage =
      draft.uploadedReference ??
      look?.image ??
      (draft.referenceIndex !== null ? (REFERENCE_PHOTOS[draft.referenceIndex] ?? null) : null);
    return {
      boutique,
      cart,
      itemCount: cart.reduce((s, l) => s + l.qty, 0),
      coupon,
      quote: quote(cart, draft.speed, coupon),
      visitLabel: `${VISIT_DAYS[draft.dayIndex].label} · ${VISIT_SLOTS[draft.slotIndex]}`,
      peopleLabel: state.user.name,
      designLabel: designLabelFor(referenceImage),
      designLevelsLabel: designsLabel(cart),
      quoteAtVisit: hasQuoteAtVisit(cart),
      referenceImage,
      address,
      visitAddress: address ? visitAddressText(address) : '',
    };
  }, [addresses, draft, state.user.name]);

  const patch = useCallback((p: Partial<BookingDraft>) => dispatch({ type: 'booking/patch', patch: p }), [dispatch]);

  /** Returns an error message, or null when applied. */
  const applyCoupon = useCallback(
    (code: string): string | null => {
      const coupon = findCoupon(code);
      if (!code.trim()) return 'Enter a coupon code';
      if (!coupon) return `${code.trim().toUpperCase()} is not a valid coupon`;
      if (couponDiscount(coupon, summary.quote.stitching) === 0) {
        return coupon.minOrder ? `${coupon.code} needs stitching above ₹${coupon.minOrder.toLocaleString('en-IN')}` : `${coupon.code} can’t be applied to this order`;
      }
      dispatch({ type: 'booking/patch', patch: { couponCode: coupon.code } });
      return null;
    },
    [dispatch, summary.quote.stitching],
  );

  /** Creates the booking request (FREE — nothing is charged now) and resets the draft. The boutique accepts it next. */
  const confirmBooking = useCallback((): Order => {
    const { boutique, cart, quote: q, peopleLabel, designLabel, designLevelsLabel, coupon, visitAddress } = summary;
    const id = orderIdFor(state.nextOrderNumber);
    const first = cart[0]?.service;
    const look = findLook(draft.referenceLookId);
    const order: Order = {
      id,
      item: q.customerLines[0].label,
      people: peopleLabel,
      design: designLevelsLabel ? `${designLevelsLabel} · ${designLabel}` : designLabel,
      boutiqueId: boutique.id,
      image: draft.uploadedReference ?? look?.image ?? first?.image ?? boutique.image,
      status: 'request',
      bill: q.customerLines,
      discount: coupon && q.discount ? { code: coupon.code, amount: q.discount } : undefined,
      speed: draft.speed,
      bookedOn: nowLabel(),
      visit: {
        date: VISIT_DAYS[draft.dayIndex].label,
        time: VISIT_SLOTS[draft.slotIndex],
        code: visitCodeFor(id),
        address: visitAddress,
      },
      tailor: { name: boutique.owner, phone: '9848012345', avatar: boutique.ownerAvatar },
    };
    dispatch({ type: 'orders/add', order });
    dispatch({ type: 'booking/reset' });
    return order;
  }, [dispatch, draft, state.nextOrderNumber, summary]);

  return {
    draft,
    summary,
    patch,
    /** Makes this the booking's boutique; `serviceId` (style picked on Book Tailor) is preselected if offered. */
    selectBoutique: useCallback(
      (boutiqueId: string, serviceId?: string) => dispatch({ type: 'booking/selectBoutique', boutiqueId, serviceId }),
      [dispatch],
    ),
    /** Visit address for this booking (a saved address id). */
    setAddress: useCallback((addressId: string) => dispatch({ type: 'booking/patch', patch: { addressId } }), [dispatch]),
    setQty: useCallback((serviceId: string, qty: number) => dispatch({ type: 'booking/setQty', serviceId, qty }), [dispatch]),
    /** Design level for an item (Basic / Medium / Heavy / Custom). */
    setDesign: useCallback((serviceId: string, levelId: string) => dispatch({ type: 'booking/setDesign', serviceId, levelId }), [dispatch]),
    startFromLook: useCallback((lookId: string) => dispatch({ type: 'booking/startFromLook', lookId }), [dispatch]),
    applyCoupon,
    removeCoupon: useCallback(() => dispatch({ type: 'booking/patch', patch: { couponCode: null } }), [dispatch]),
    confirmBooking,
    isSlotFull: (i: number) => FULL_SLOTS.includes(i),
  };
}
