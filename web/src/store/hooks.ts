import { useCallback, useMemo } from 'react';
import { nextStatus, orderIdFor, visitCodeFor, type CustomerStage, type OrderEvent } from '../contract';
import { FULL_SLOTS, NECK_STYLES, REFERENCE_PHOTOS, VISIT_DAYS, VISIT_SLOTS } from '../data/booking';
import { findBoutique } from '../data/boutiques';
import { findCoupon } from '../data/coupons';
import { findLook } from '../data/looks';
import { visitAddress } from '../data/user';
import type { Boutique, Coupon, Order, PersonMeasurements } from '../types/models';
import { customerStage } from '../utils/orders';
import { couponDiscount, quote, type CartLine, type Quote } from '../utils/pricing';
import { useStore } from './context';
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

  /** Customer pays the full final bill (after the tailor measured at home) → fabric collected. */
  const payOrder = useCallback(
    (id: string, methodLabel: string) =>
      apply(id, { type: 'customerPay' }, { paidOn: nowLabel(), paidWith: methodLabel, transactionId: `T${Date.now()}` }),
    [apply],
  );

  /**
   * Customer received the outfit — confirm delivery and rate (no payment here).
   * Rating an order that is already delivered only updates the rating/review.
   */
  const confirmDelivery = useCallback(
    (id: string, rating: number, review?: string) => {
      const order = orders.find(o => o.id === id);
      if (order?.status === 'delivered') {
        dispatch({ type: 'orders/patch', id, patch: { rating, review } });
        return true;
      }
      return apply(id, { type: 'customerConfirmDelivery' }, { deliveredOn: 'Today', rating, review });
    },
    [apply, dispatch, orders],
  );

  /** Free cancellation while the booking is requested or accepted (nothing was charged). */
  const cancelOrder = useCallback((id: string) => apply(id, { type: 'customerCancel' }), [apply]);

  const getOrder = useCallback((id: string | undefined) => orders.find(o => o.id === id), [orders]);

  const spotlight = useMemo(() => {
    for (const stage of SPOTLIGHT) {
      const match = orders.find(o => customerStage(o) === stage);
      if (match) return match;
    }
    return orders[0];
  }, [orders]);

  return { orders, getOrder, spotlight, payOrder, confirmDelivery, cancelOrder };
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
  /** "Priya & Amma" */
  peopleLabel: string;
  /** "Round neck" */
  designLabel: string;
  /** Selected reference photo (look, upload or example), if any. */
  referenceImage: string | null;
};

export function useBooking() {
  const { state, dispatch } = useStore();
  const draft = state.booking;

  const summary = useMemo<BookingSummary>(() => {
    const boutique = findBoutique(draft.boutiqueId) ?? findBoutique('sri-vani')!;
    const cart: CartLine[] = boutique.services
      .map(service => ({ service, qty: draft.quantities[service.id] ?? 0 }))
      .filter(l => l.qty > 0);
    const coupon = draft.couponCode ? findCoupon(draft.couponCode) : undefined;
    const names = draft.people.map(p => p.name.replace(' (Me)', ''));
    const peopleLabel = names.length > 1 ? `${names.slice(0, -1).join(', ')} & ${names[names.length - 1]}` : names[0] ?? '';
    const look = findLook(draft.referenceLookId);
    return {
      boutique,
      cart,
      itemCount: cart.reduce((s, l) => s + l.qty, 0),
      coupon,
      quote: quote(cart, draft.speed, coupon),
      visitLabel: `${VISIT_DAYS[draft.dayIndex].label} · ${VISIT_SLOTS[draft.slotIndex]}`,
      peopleLabel,
      designLabel: `${NECK_STYLES[draft.neckIndex].label} neck`,
      referenceImage:
        draft.uploadedReference ??
        look?.image ??
        (draft.referenceIndex !== null ? (REFERENCE_PHOTOS[draft.referenceIndex] ?? null) : null),
    };
  }, [draft]);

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
    const { boutique, cart, quote: q, peopleLabel, designLabel, coupon } = summary;
    const id = orderIdFor(state.nextOrderNumber);
    const first = cart[0]?.service;
    const look = findLook(draft.referenceLookId);
    const order: Order = {
      id,
      item: q.customerLines[0].label,
      people: peopleLabel.replace(' & ', ' · '),
      design: designLabel,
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
    selectBoutique: useCallback((boutiqueId: string) => dispatch({ type: 'booking/selectBoutique', boutiqueId }), [dispatch]),
    setQty: useCallback((serviceId: string, qty: number) => dispatch({ type: 'booking/setQty', serviceId, qty }), [dispatch]),
    setMeasurement: useCallback(
      (personId: string, field: number, value: number) => dispatch({ type: 'booking/setMeasurement', personId, field, value }),
      [dispatch],
    ),
    setPersonValues: useCallback(
      (personId: string, values: number[]) => dispatch({ type: 'booking/setPersonValues', personId, values }),
      [dispatch],
    ),
    addPerson: useCallback((person: PersonMeasurements) => dispatch({ type: 'booking/addPerson', person }), [dispatch]),
    removePerson: useCallback((personId: string) => dispatch({ type: 'booking/removePerson', personId }), [dispatch]),
    startFromLook: useCallback((lookId: string) => dispatch({ type: 'booking/startFromLook', lookId }), [dispatch]),
    applyCoupon,
    removeCoupon: useCallback(() => dispatch({ type: 'booking/patch', patch: { couponCode: null } }), [dispatch]),
    confirmBooking,
    isSlotFull: (i: number) => FULL_SLOTS.includes(i),
  };
}
