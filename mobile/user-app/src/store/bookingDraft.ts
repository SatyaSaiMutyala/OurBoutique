/**
 * Booking draft — what the customer picks across the booking flow
 * (Boutique & services → Choose design → Schedule visit) and how it becomes an order.
 * No measurements: the tailor takes them for everyone at the home visit (contract `measurements.ts`).
 * Pure functions only; state lives in `BookingProvider`.
 */
import { orderIdFor, quoteOrder, visitCodeFor, type OrderQuote } from '../contract';
import { currentUser, getBoutique, homeVisitAddress, tailorFor } from '../data';
import {
  boutiqueServices,
  defaultDeliverySpeed,
  defaultNeckStyle,
  defaultReferencePhoto,
  defaultServiceQuantities,
  defaultSleeveStyle,
  defaultTailorInstructions,
  defaultTimeSlot,
  defaultVisitDate,
  neckStyles,
  sleeveStyles,
  timeSlots,
  visitDates,
  type BookingService,
  type DeliverySpeed,
} from '../data/booking';
import type { Order } from '../types/models';

export type DesignChoice = {
  neck: string;
  sleeve: string;
  /** Selected reference photo id, or null for none. */
  referencePhoto: string | null;
  instructions: string;
  /** Instruction chips the customer added ("Add lining", …). */
  addedChips: string[];
};

export type BookingDraft = {
  boutiqueId: string;
  /** Quantity per service id. */
  quantities: Record<string, number>;
  design: DesignChoice;
  visitDateId: string;
  timeSlotId: string;
  speed: DeliverySpeed['id'];
};

/** A draft with the design's defaults (2 × Blouse at Sri Vani, Wed 3 Dec · 4:00 PM, Standard). */
export const createBookingDraft = (boutiqueId = 'sri-vani'): BookingDraft => ({
  boutiqueId,
  quantities: { ...defaultServiceQuantities },
  design: {
    neck: defaultNeckStyle,
    sleeve: defaultSleeveStyle,
    referencePhoto: defaultReferencePhoto,
    instructions: defaultTailorInstructions,
    addedChips: [],
  },
  visitDateId: defaultVisitDate,
  timeSlotId: defaultTimeSlot,
  speed: defaultDeliverySpeed,
});

export type BookingLine = { service: BookingService; quantity: number };

export type BookingSummary = {
  lines: BookingLine[];
  /** Number of garments. */
  count: number;
  /** "Blouse × 2, Gown" */
  itemsLabel: string;
  quote: OrderQuote;
  visitDate: (typeof visitDates)[number];
  timeSlot: (typeof timeSlots)[number];
};

const lineLabel = ({ service, quantity }: BookingLine) => (quantity > 1 ? `${service.name} × ${quantity}` : service.name);

/** Everything the booking screens show, derived from the draft (prices via the contract's `quoteOrder`). */
export function summarizeBooking(draft: BookingDraft): BookingSummary {
  const lines = boutiqueServices
    .map(service => ({ service, quantity: draft.quantities[service.id] ?? 0 }))
    .filter(line => line.quantity > 0);
  const itemsLabel = lines.map(lineLabel).join(', ');
  const stitching = lines.reduce((sum, l) => sum + l.quantity * l.service.price, 0);
  return {
    lines,
    count: lines.reduce((sum, l) => sum + l.quantity, 0),
    itemsLabel,
    quote: quoteOrder({ stitching, fastrack: draft.speed === 'fastrack', itemsLabel: itemsLabel || undefined }),
    visitDate: visitDates.find(d => d.id === draft.visitDateId) ?? visitDates[0],
    timeSlot: timeSlots.find(t => t.id === draft.timeSlotId) ?? timeSlots[0],
  };
}

/** "Round neck · Elbow sleeves" */
export function designLabel(design: DesignChoice): string {
  const neck = neckStyles.find(n => n.id === design.neck)?.label;
  const sleeve = sleeveStyles.find(s => s.id === design.sleeve)?.label;
  return [neck && `${neck} neck`, sleeve && `${sleeve} sleeves`].filter(Boolean).join(' · ');
}

/** "Priya" — the people label a new booking starts with. */
export const customerFirstName = () => currentUser.name.trim().split(/\s+/)[0] ?? currentUser.name;

/** The order a confirmed booking creates (status `request` — the boutique still has to accept). */
export function buildBookingOrder(draft: BookingDraft, orderNumber: number, bookedOn: string): Order | null {
  const summary = summarizeBooking(draft);
  if (summary.count === 0) return null;
  const boutique = getBoutique(draft.boutiqueId);
  const id = orderIdFor(orderNumber);
  return {
    id,
    item: summary.itemsLabel,
    // Only the customer is known at booking — the tailor records everyone else at the visit.
    details: [customerFirstName(), designLabel(draft.design)].filter(Boolean).join(' · '),
    boutique: boutique.name,
    boutiqueId: boutique.id,
    boutiqueImage: boutique.image,
    image: summary.lines[0].service.image,
    status: 'request',
    fastrack: draft.speed === 'fastrack',
    bill: summary.quote.customerLines,
    bookedOn,
    visit: {
      date: summary.visitDate.label,
      time: summary.timeSlot.label,
      code: visitCodeFor(id),
      address: homeVisitAddress,
    },
    tailor: tailorFor(boutique.id),
  };
}
