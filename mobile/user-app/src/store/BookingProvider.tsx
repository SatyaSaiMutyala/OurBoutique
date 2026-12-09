import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { sizePresetValues, type DeliverySpeed, type SizePreset } from '../data/booking';
import { useOrders } from './OrdersProvider';
import { createBookingDraft, summarizeBooking, type BookingDraft, type BookingSummary, type DesignChoice } from './bookingDraft';

type BookingContextValue = {
  draft: BookingDraft;
  /** Derived lines, label, quote (contract `quoteOrder`) and visit slot. */
  summary: BookingSummary;
  /** Opening another boutique starts a fresh cart for it. */
  selectBoutique: (boutiqueId: string) => void;
  setQuantity: (serviceId: string, quantity: number) => void;
  setMeasurement: (person: number, field: number, value: number) => void;
  applyPreset: (person: number, preset: SizePreset) => void;
  updateDesign: (patch: Partial<DesignChoice>) => void;
  setVisitDate: (dateId: string) => void;
  setTimeSlot: (slotId: string) => void;
  setSpeed: (speed: DeliverySpeed['id']) => void;
  /** Creates the order from the draft and clears it. Returns the order id, or null when the cart is empty. */
  confirmBooking: () => string | null;
  resetBooking: () => void;
};

const BookingContext = createContext<BookingContextValue | null>(null);

/** Holds the in-progress booking so every booking screen edits — and the order receives — the same selections. */
export function BookingProvider({ children }: { children: ReactNode }) {
  const { createBooking } = useOrders();
  const [draft, setDraft] = useState<BookingDraft>(() => createBookingDraft());

  const selectBoutique = useCallback(
    (boutiqueId: string) => setDraft(prev => (prev.boutiqueId === boutiqueId ? prev : createBookingDraft(boutiqueId))),
    [],
  );

  const setQuantity = useCallback(
    (serviceId: string, quantity: number) =>
      setDraft(prev => ({ ...prev, quantities: { ...prev.quantities, [serviceId]: Math.max(0, quantity) } })),
    [],
  );

  const setMeasurement = useCallback(
    (person: number, field: number, value: number) =>
      setDraft(prev => ({
        ...prev,
        measurements: prev.measurements.map((row, p) => (p === person ? row.map((v, f) => (f === field ? value : v)) : row)),
        presets: prev.presets.map((v, p) => (p === person ? 'Custom' : v)),
      })),
    [],
  );

  const applyPreset = useCallback(
    (person: number, preset: SizePreset) =>
      setDraft(prev => ({
        ...prev,
        presets: prev.presets.map((v, p) => (p === person ? preset : v)),
        measurements:
          preset === 'Custom'
            ? prev.measurements
            : prev.measurements.map((row, p) => (p === person ? [...sizePresetValues[preset]] : row)),
      })),
    [],
  );

  const updateDesign = useCallback(
    (patch: Partial<DesignChoice>) => setDraft(prev => ({ ...prev, design: { ...prev.design, ...patch } })),
    [],
  );

  const setVisitDate = useCallback((visitDateId: string) => setDraft(prev => ({ ...prev, visitDateId })), []);
  const setTimeSlot = useCallback((timeSlotId: string) => setDraft(prev => ({ ...prev, timeSlotId })), []);
  const setSpeed = useCallback((speed: DeliverySpeed['id']) => setDraft(prev => ({ ...prev, speed })), []);
  const resetBooking = useCallback(() => setDraft(createBookingDraft()), []);

  const confirmBooking = useCallback(() => {
    const orderId = createBooking(draft);
    if (orderId) setDraft(createBookingDraft());
    return orderId;
  }, [createBooking, draft]);

  const summary = useMemo(() => summarizeBooking(draft), [draft]);

  const value = useMemo(
    () => ({
      draft,
      summary,
      selectBoutique,
      setQuantity,
      setMeasurement,
      applyPreset,
      updateDesign,
      setVisitDate,
      setTimeSlot,
      setSpeed,
      confirmBooking,
      resetBooking,
    }),
    [draft, summary, selectBoutique, setQuantity, setMeasurement, applyPreset, updateDesign, setVisitDate, setTimeSlot, setSpeed, confirmBooking, resetBooking],
  );

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBooking(): BookingContextValue {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error('useBooking must be used inside <BookingProvider>');
  return ctx;
}
