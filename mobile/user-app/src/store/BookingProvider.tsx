import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { useSnackbar } from '../components/feedback';
import type { DeliverySpeed } from '../data/booking';
import { useBookOrderMutation, useCheckCouponMutation, useUploadReferenceMutation } from '../services/api/api';
import { failureMessage } from '../services/api/baseQuery';
import { useAccount } from './AccountProvider';
import {
  buildBookingRequest,
  createBookingDraft,
  referenceAssetOf,
  summarizeBooking,
  UPLOADED_PHOTO,
  type BookingDraft,
  type BookingSummary,
  type DesignChoice,
} from './bookingDraft';

/** Her own photo as a multipart part (React Native's FormData takes { uri, name, type }). */
function photoPart(uri: string) {
  const ext = /\.(png|webp|heic|jpe?g)$/i.exec(uri)?.[1]?.toLowerCase() ?? 'jpg';
  const type = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : ext === 'heic' ? 'image/heic' : 'image/jpeg';
  return { uri, name: `reference.${ext === 'jpeg' ? 'jpg' : ext}`, type };
}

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
  /** Checks a coupon code with the server; resolves to an error message for the snackbar, or null when applied. */
  applyCoupon: (code: string) => Promise<string | null>;
  removeCoupon: () => void;
  /**
   * Books the draft (POST /me/orders, her photo uploaded first) and clears it. Resolves to the new
   * order id, or null when it couldn't be booked (the snackbar says why).
   */
  confirmBooking: () => Promise<string | null>;
  resetBooking: () => void;
};

const BookingContext = createContext<BookingContextValue | null>(null);

/** Holds the in-progress booking so every booking screen edits — and the order receives — the same selections. */
export function BookingProvider({ children }: { children: ReactNode }) {
  const { selectedAddress, profile } = useAccount();
  const { showSnackbar } = useSnackbar();
  const [checkCoupon] = useCheckCouponMutation();
  const [uploadReference] = useUploadReferenceMutation();
  const [bookOrder] = useBookOrderMutation();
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

  const summary = useMemo(() => summarizeBooking(draft, profile.rewardsBalance), [draft, profile.rewardsBalance]);

  const applyCoupon = useCallback(
    async (code: string) => {
      const trimmed = code.trim();
      if (!trimmed) return 'Enter a coupon code';
      try {
        const applied = await checkCoupon({ code: trimmed, stitching: summary.quote.stitching }).unwrap();
        setDraft(prev => ({ ...prev, couponCode: applied.code }));
        return null;
      } catch (e) {
        return failureMessage(e);
      }
    },
    [checkCoupon, summary.quote.stitching],
  );

  const removeCoupon = useCallback(() => setDraft(prev => ({ ...prev, couponCode: null })), []);

  const confirmBooking = useCallback(async () => {
    if (summary.count === 0) {
      showSnackbar({ message: 'Add at least one service to book a visit', type: 'error' });
      return null;
    }
    if (!selectedAddress.id) {
      showSnackbar({ message: 'Add the address where the tailor should visit', type: 'error' });
      return null;
    }
    try {
      let referencePhoto = referenceAssetOf(draft.design);
      if (draft.design.referencePhoto === UPLOADED_PHOTO && draft.design.uploadedPhoto) {
        const form = new FormData();
        form.append('purpose', 'reference-photo');
        form.append('file', photoPart(draft.design.uploadedPhoto) as unknown as Blob);
        referencePhoto = (await uploadReference(form).unwrap()).id;
      }
      const request = buildBookingRequest(draft, { addressId: selectedAddress.id, customerName: profile.name, referencePhoto });
      if (!request) return null;
      const order = await bookOrder(request).unwrap();
      setDraft(createBookingDraft());
      return order.id;
    } catch (e) {
      showSnackbar({ message: failureMessage(e), type: 'error' });
      return null;
    }
  }, [summary.count, selectedAddress.id, draft, profile.name, uploadReference, bookOrder, showSnackbar]);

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
