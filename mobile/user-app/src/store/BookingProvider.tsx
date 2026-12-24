import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { couponDiscount, findCoupon, type DeliverySpeed } from '../data/booking';
import { formatINR } from '../utils/format';
import { useAccount } from './AccountProvider';
import { useOrders } from './OrdersProvider';
import { createBookingDraft, summarizeBooking, type BookingDraft, type BookingSummary, type DesignChoice } from './bookingDraft';

type BookingContextValue = {
  draft: BookingDraft;
  /** Derived lines, label, quote (contract `quoteOrder`) and visit slot. */
  summary: BookingSummary;
  /**
   * Opening another boutique starts a fresh cart for it. With `serviceId` (booked from a category)
   * that service is put in the cart — replacing the untouched default cart.
   */
  selectBoutique: (boutiqueId: string, serviceId?: string) => void;
  setQuantity: (serviceId: string, quantity: number) => void;
  updateDesign: (patch: Partial<DesignChoice>) => void;
  /** Design level for a service in the cart (Basic / Medium / Heavy / Custom). */
  setDesignLevel: (serviceId: string, levelId: string) => void;
  setVisitDate: (dateId: string) => void;
  setTimeSlot: (slotId: string) => void;
  setSpeed: (speed: DeliverySpeed['id']) => void;
  /** Applies a coupon code; returns an error message for the snackbar, or null when applied. */
  applyCoupon: (code: string) => string | null;
  removeCoupon: () => void;
  /** Creates the order from the draft and clears it. Returns the order id, or null when the cart is empty. */
  confirmBooking: () => string | null;
  resetBooking: () => void;
};

const BookingContext = createContext<BookingContextValue | null>(null);

/** Holds the in-progress booking so every booking screen edits — and the order receives — the same selections. */
export function BookingProvider({ children }: { children: ReactNode }) {
  const { createBooking } = useOrders();
  const { visitAddress, profile } = useAccount();
  const [draft, setDraft] = useState<BookingDraft>(() => createBookingDraft());

  const selectBoutique = useCallback(
    (boutiqueId: string, serviceId?: string) =>
      setDraft(prev => {
        if (prev.boutiqueId !== boutiqueId || (serviceId && prev.pristine && !prev.quantities[serviceId])) {
          return { ...createBookingDraft(boutiqueId, serviceId), pristine: !serviceId };
        }
        if (serviceId && !prev.quantities[serviceId]) {
          return { ...prev, pristine: false, quantities: { ...prev.quantities, [serviceId]: 1 } };
        }
        return prev;
      }),
    [],
  );

  const setQuantity = useCallback(
    (serviceId: string, quantity: number) =>
      setDraft(prev => ({ ...prev, pristine: false, quantities: { ...prev.quantities, [serviceId]: Math.max(0, quantity) } })),
    [],
  );

  const updateDesign = useCallback(
    (patch: Partial<DesignChoice>) => setDraft(prev => ({ ...prev, design: { ...prev.design, ...patch } })),
    [],
  );

  const setDesignLevel = useCallback(
    (serviceId: string, levelId: string) =>
      setDraft(prev => ({ ...prev, designLevels: { ...prev.designLevels, [serviceId]: levelId } })),
    [],
  );

  const setVisitDate = useCallback((visitDateId: string) => setDraft(prev => ({ ...prev, visitDateId })), []);
  const setTimeSlot = useCallback((timeSlotId: string) => setDraft(prev => ({ ...prev, timeSlotId })), []);
  const setSpeed = useCallback((speed: DeliverySpeed['id']) => setDraft(prev => ({ ...prev, speed })), []);
  const resetBooking = useCallback(() => setDraft(createBookingDraft()), []);

  const summary = useMemo(() => summarizeBooking(draft), [draft]);

  const applyCoupon = useCallback(
    (code: string) => {
      const trimmed = code.trim();
      if (!trimmed) return 'Enter a coupon code';
      const coupon = findCoupon(trimmed);
      if (!coupon) return `${trimmed.toUpperCase()} is not a valid coupon`;
      if (!couponDiscount(coupon, summary.quote.stitching)) {
        return coupon.minOrder
          ? `${coupon.code} needs stitching of ${formatINR(coupon.minOrder)} or more`
          : `${coupon.code} doesn’t apply to this booking`;
      }
      setDraft(prev => ({ ...prev, couponCode: coupon.code }));
      return null;
    },
    [summary.quote.stitching],
  );

  const removeCoupon = useCallback(() => setDraft(prev => ({ ...prev, couponCode: null })), []);

  const confirmBooking = useCallback(() => {
    const orderId = createBooking(draft, { visitAddress, customerName: profile.name });
    if (orderId) setDraft(createBookingDraft());
    return orderId;
  }, [createBooking, draft, visitAddress, profile.name]);

  const value = useMemo(
    () => ({
      draft,
      summary,
      selectBoutique,
      setQuantity,
      updateDesign,
      setDesignLevel,
      setVisitDate,
      setTimeSlot,
      setSpeed,
      applyCoupon,
      removeCoupon,
      confirmBooking,
      resetBooking,
    }),
    [
      draft,
      summary,
      selectBoutique,
      setQuantity,
      updateDesign,
      setDesignLevel,
      setVisitDate,
      setTimeSlot,
      setSpeed,
      applyCoupon,
      removeCoupon,
      confirmBooking,
      resetBooking,
    ],
  );

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBooking(): BookingContextValue {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error('useBooking must be used inside <BookingProvider>');
  return ctx;
}
