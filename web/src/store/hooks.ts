import { useCallback, useMemo } from 'react';
import { defaultDesignLevel, designLevelsOfItem, piecePrice, profileMeasurements, rateCardOf, type CustomerStage } from '../contract';
import { useSnackbar } from '../components/feedback';
import { assetRefOf } from '../data/boutiqueAssets';
import { failureMessage } from '../services/api/baseQuery';
import { skipToken } from '@reduxjs/toolkit/query/react';
import { api, useBookOrderMutation, useCheckCouponMutation, useOrderActionMutation, useStartCheckoutMutation, useUploadReferenceMutation } from '../services/api/api';
import { CheckoutUnavailable, openCheckout } from '../services/payments/checkout';
import { toOrder } from '../utils/orderView';
import { FULL_SLOTS, REFERENCE_PHOTOS, VISIT_DAYS, VISIT_SLOTS } from '../data/booking';
import { findBoutique } from '../data/boutiques';
import { findCoupon, referralCoupon } from '../data/coupons';
import { findLook } from '../data/looks';
import { visitAddressText } from '../data/user';
import type { Address, Boutique, Coupon, Order } from '../types/models';
import { customerStage } from '../utils/orders';
import { designsLabel, hasQuoteAtVisit, quote, type CartLine, type Quote } from '../utils/pricing';
import { useStore } from './context';
import { useAddresses, useAuth } from './account';
import type { BookingDraft } from './state';

/* ─── Orders ─────────────────────────────────────────────────── */

/** Which order the "Track Order" nav opens: payment due → out for delivery → requested → visit → stitching. */
const SPOTLIGHT: CustomerStage[] = ['paymentDue', 'outForDelivery', 'requested', 'visitScheduled', 'stitching'];
const NO_ORDERS: Order[] = [];

type OrderCall = Parameters<ReturnType<typeof useOrderActionMutation>[0]>[0];

/**
 * Her tailoring orders from the API (newest first). AccountSync loads them after login and again when
 * she comes back to the tab or opens a page after a while — no polling; pages only read that cache.
 * Every action is one API call:
 * the server applies the contract's lifecycle (`nextStatus`) and sends the order back, which
 * replaces it in the list. Each resolves true when it worked; a refusal shows the server's sentence.
 */
export function useOrders() {
  const { state } = useStore();
  const { showError, showInfo } = useSnackbar();
  const list = api.endpoints.listMyOrders.useQueryState(state.signedIn ? undefined : skipToken);
  const orders = useMemo(() => (state.signedIn && list.data ? list.data.items.map(toOrder) : NO_ORDERS), [list.data, state.signedIn]);
  const [act] = useOrderActionMutation();
  const [startCheckout] = useStartCheckoutMutation();

  const run = useCallback(
    async (call: OrderCall): Promise<boolean> => {
      try {
        await act(call).unwrap();
        return true;
      } catch (e) {
        showError(failureMessage(e));
        return false;
      }
    },
    [act, showError],
  );

  /**
   * Pays online through Razorpay: the server makes the Razorpay order, the checkout opens on her
   * choice (UPI, card…), and the server checks Razorpay's signature before the order moves on.
   * Closing the checkout charges nothing. (Server in test mode: no checkout, a test payment.)
   */
  const payOnline = useCallback(
    async (id: string, part: 'advance' | 'balance', methodLabel: string): Promise<boolean> => {
      try {
        const checkout = await startCheckout({ id, part }).unwrap();
        const result = await openCheckout(checkout, methodLabel);
        if (!result) {
          showInfo('Payment cancelled · nothing was charged.');
          return false;
        }
        await act({ id, action: 'checkout/verify', ...result }).unwrap();
        return true;
      } catch (e) {
        showError(e instanceof CheckoutUnavailable ? e.message : failureMessage(e));
        return false;
      }
    },
    [act, startCheckout, showError, showInfo],
  );

  /** Customer pays the advance of the final bill (after the tailor measured at home) → fabric collected. */
  const payOrder = useCallback((id: string, methodLabel: string) => payOnline(id, 'advance', methodLabel), [payOnline]);

  /**
   * The balance, while the order is out for delivery: paid online now, or cash to the delivery
   * partner (only when the admin allows cash — the server says so otherwise).
   */
  const payBalance = useCallback(
    (id: string, methodLabel: string, method: 'online' | 'cash' = 'online') =>
      method === 'cash' ? run({ id, action: 'pay', part: 'balance', method: 'cash' }) : payOnline(id, 'balance', methodLabel),
    [run, payOnline],
  );

  /**
   * Customer received the outfit — confirm delivery and rate. Needs the balance settled first
   * (paid online, or cash chosen). Rating an order that is already delivered only updates the rating/review.
   */
  const confirmDelivery = useCallback(
    (id: string, rating: number, review?: string) => {
      const delivered = orders.find(o => o.id === id)?.status === 'delivered';
      return run(delivered ? { id, action: 'rate', rating, review } : { id, action: 'confirm-delivery', rating, review });
    },
    [orders, run],
  );

  /** Free cancellation while the booking is requested or accepted (nothing was charged). */
  const cancelOrder = useCallback((id: string) => run({ id, action: 'cancel' }), [run]);

  /** Moves the home visit to another day / slot (`VISIT_DAYS` / `VISIT_SLOTS`) before the tailor has visited. */
  const rescheduleVisit = useCallback(
    async (id: string, dayIndex: number, slotIndex: number) => {
      const day = VISIT_DAYS[dayIndex];
      const time = VISIT_SLOTS[slotIndex];
      if (!day || !time || FULL_SLOTS.includes(slotIndex)) return false;
      return run({ id, action: 'reschedule', date: day.iso, time });
    },
    [run],
  );

  const getOrder = useCallback((id: string | undefined) => orders.find(o => o.id === id), [orders]);

  const spotlight = useMemo(() => {
    for (const stage of SPOTLIGHT) {
      const match = orders.find(o => customerStage(o) === stage);
      if (match) return match;
    }
    return orders[0];
  }, [orders]);

  return { orders, loading: list.isLoading, getOrder, spotlight, payOrder, payBalance, confirmDelivery, cancelOrder, rescheduleVisit };
}

/** The home visit can be moved until the tailor has visited (booking requested or accepted). */
export const canReschedule = (o: Pick<Order, 'status'>) => o.status === 'request' || o.status === 'accepted';

/* ─── Measurements ───────────────────────────────────────────── */

export type ProfileMeasurement = ReturnType<typeof profileMeasurements>[number];

/**
 * Account → My measurements: the latest values per person that tailors took at home visits
 * (contract `profileMeasurements` over her orders, newest first). Read-only for the customer.
 */
export function useProfileMeasurements(): ProfileMeasurement[] {
  const { orders } = useOrders();
  return useMemo(() => profileMeasurements(orders), [orders]);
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
  const { user } = useAuth();
  const { showError } = useSnackbar();
  const [checkCoupon] = useCheckCouponMutation();
  const [uploadReference] = useUploadReferenceMutation();
  const [book] = useBookOrderMutation();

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
    const coupon = draft.couponCode ? (findCoupon(draft.couponCode) ?? referralCoupon(draft.couponCode)) : undefined;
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
      quote: quote(cart, draft.speed, coupon, user.rewardsBalance),
      visitLabel: `${VISIT_DAYS[draft.dayIndex].label} · ${VISIT_SLOTS[draft.slotIndex]}`,
      peopleLabel: user.name,
      designLabel: designLabelFor(referenceImage),
      designLevelsLabel: designsLabel(cart),
      quoteAtVisit: hasQuoteAtVisit(cart),
      referenceImage,
      address,
      visitAddress: address ? visitAddressText(address) : '',
    };
  }, [addresses, draft, user.name, user.rewardsBalance]);

  const patch = useCallback((p: Partial<BookingDraft>) => dispatch({ type: 'booking/patch', patch: p }), [dispatch]);

  /** Checks the code with the server (it knows her first booking); returns an error message, or null when applied. */
  const applyCoupon = useCallback(
    async (code: string): Promise<string | null> => {
      if (!code.trim()) return 'Enter a coupon code';
      try {
        const ok = await checkCoupon({ code: code.trim(), stitching: summary.quote.stitching }).unwrap();
        dispatch({ type: 'booking/patch', patch: { couponCode: ok.code } });
        return null;
      } catch (e) {
        return failureMessage(e);
      }
    },
    [checkCoupon, dispatch, summary.quote.stitching],
  );

  /**
   * Sends the booking (FREE — nothing is charged now). Every price is worked out again on the server
   * from the boutique's rate card. Resets the draft and resolves the new order; null when it failed
   * (the server's sentence is shown).
   */
  const confirmBooking = useCallback(async (): Promise<Order | null> => {
    const { boutique, cart, address, referenceImage } = summary;
    const day = VISIT_DAYS[draft.dayIndex];
    const time = VISIT_SLOTS[draft.slotIndex];
    if (!address) {
      showError('Add the address for the home visit first.');
      return null;
    }
    const person = user.name.trim().split(/\s+/)[0] || 'Me';
    const items = cart.flatMap(l =>
      Array.from({ length: l.qty }, () => ({ itemId: l.service.id, person, designLevelId: l.design?.id ?? defaultDesignLevel(l.service.id) })),
    );
    try {
      let referencePhoto = assetRefOf(referenceImage);
      if (draft.uploadedReference) {
        const blob = await (await fetch(draft.uploadedReference)).blob();
        const form = new FormData();
        form.append('purpose', 'reference-photo');
        form.append('file', blob, 'reference.jpg');
        referencePhoto = (await uploadReference(form).unwrap()).id;
      }
      const view = await book({
        boutiqueId: boutique.id,
        items,
        fastrack: draft.speed === 'fastrack',
        couponCode: draft.couponCode,
        visit: { date: day?.iso ?? '', time: time ?? '' },
        addressId: address.id,
        referencePhoto,
        notes: draft.instructions.trim() || null,
      }).unwrap();
      dispatch({ type: 'booking/reset' });
      return toOrder(view);
    } catch (e) {
      showError(failureMessage(e));
      return null;
    }
  }, [book, dispatch, draft, showError, summary, uploadReference, user.name]);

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
