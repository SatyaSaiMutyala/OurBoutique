/**
 * Booking draft — what the customer picks across the booking flow
 * (Boutique & services → Choose design → Schedule visit → Review) and how it becomes an order.
 * No neck / sleeve questions: the customer shares a reference photo and notes; the tailor discusses the rest at the visit.
 * No measurements: the tailor takes them for everyone at the home visit (contract `measurements.ts`).
 * Pure functions only; state lives in `BookingProvider`.
 */
import type { ImageSourcePropType } from 'react-native';
import {
  defaultDesignLevel,
  designLevelsOfItem,
  orderIdFor,
  piecePrice,
  quoteOrder,
  rateCardOf,
  visitCodeFor,
  type DesignLevel,
  type OrderQuote,
  type PiecePrice,
} from '../contract';
import { currentUser, getBoutique, homeVisitAddress, tailorFor } from '../data';
import {
  couponDiscount,
  defaultDeliverySpeed,
  defaultReferencePhoto,
  defaultServiceQuantities,
  defaultTailorInstructions,
  defaultTimeSlot,
  defaultVisitDate,
  DESIGN_AT_VISIT,
  DESIGN_FROM_PHOTO,
  findCoupon,
  referencePhotos,
  servicesFor,
  timeSlots,
  visitDates,
  type BookingService,
  type Coupon,
  type DeliverySpeed,
} from '../data/booking';
import type { Order } from '../types/models';

/** `referencePhoto` value when the customer's own upload is selected. */
export const UPLOADED_PHOTO = 'upload';

export type DesignChoice = {
  /** Selected reference photo id (`UPLOADED_PHOTO` = the customer's own), or null for none. */
  referencePhoto: string | null;
  /** Photo the customer picked from the gallery (kept while they try the examples). */
  uploadedPhoto: string | null;
  instructions: string;
  /** Instruction chips the customer added ("Add lining", …). */
  addedChips: string[];
};

export type BookingDraft = {
  boutiqueId: string;
  /** Quantity per service id. */
  quantities: Record<string, number>;
  /** Design level per service id (the admin's levels; missing = Basic). */
  designLevels: Record<string, string>;
  design: DesignChoice;
  visitDateId: string;
  timeSlotId: string;
  speed: DeliverySpeed['id'];
  /** Coupon code applied on the review step (null = none). */
  couponCode: string | null;
  /** True until the customer changes the cart (a category tap may then replace the default cart). */
  pristine: boolean;
};

/**
 * A draft with the design's defaults (2 × Blouse at Sri Vani, Wed 3 Dec · 4:00 PM, Standard).
 * With `serviceId` (booked from a category) the cart starts with just that service.
 */
export const createBookingDraft = (boutiqueId = 'sri-vani', serviceId?: string): BookingDraft => ({
  boutiqueId,
  quantities: serviceId ? { [serviceId]: 1 } : { ...defaultServiceQuantities },
  designLevels: {},
  design: {
    referencePhoto: defaultReferencePhoto,
    uploadedPhoto: null,
    instructions: defaultTailorInstructions,
    addedChips: [],
  },
  visitDateId: defaultVisitDate,
  timeSlotId: defaultTimeSlot,
  speed: defaultDeliverySpeed,
  couponCode: null,
  pristine: true,
});

/** One booked item: pieces, the design level picked and the price of one piece. */
export type BookingLine = { service: BookingService; quantity: number; level?: DesignLevel; unit: PiecePrice };

export type BookingSummary = {
  lines: BookingLine[];
  /** Number of garments. */
  count: number;
  /** "Blouse × 2, Gown" */
  itemsLabel: string;
  /** "Medium Design" (each level once). */
  designLevelsLabel: string;
  /** A custom / bridal design is priced by the tailor at the visit (not in the estimate). */
  quoteAtVisit: boolean;
  quote: OrderQuote;
  /** Applied coupon (undefined when none / unknown). */
  coupon?: Coupon;
  visitDate: (typeof visitDates)[number];
  timeSlot: (typeof timeSlots)[number];
};

const lineLabel = ({ service, quantity }: BookingLine) => (quantity > 1 ? `${service.name} × ${quantity}` : service.name);

/** Everything the booking screens show, derived from the draft (prices via the contract's `quoteOrder`). */
export function summarizeBooking(draft: BookingDraft): BookingSummary {
  const card = rateCardOf(draft.boutiqueId);
  const lines = servicesFor(draft.boutiqueId)
    .map(service => {
      const levelId = draft.designLevels[service.id] ?? defaultDesignLevel(service.itemId);
      const level = designLevelsOfItem(service.itemId).find(l => l.id === levelId);
      return { service, quantity: draft.quantities[service.id] ?? 0, level, unit: piecePrice(card, service.itemId, level?.id) };
    })
    .filter(line => line.quantity > 0);
  const itemsLabel = lines.map(lineLabel).join(', ');
  const stitching = lines.reduce((sum, l) => sum + l.quantity * l.unit.total, 0);
  const coupon = draft.couponCode ? findCoupon(draft.couponCode) : undefined;
  return {
    lines,
    count: lines.reduce((sum, l) => sum + l.quantity, 0),
    itemsLabel,
    designLevelsLabel: [...new Set(lines.flatMap(l => (l.level ? [l.level.name] : [])))].join(', '),
    quoteAtVisit: lines.some(l => l.unit.quoteAtVisit),
    coupon,
    quote: quoteOrder({
      stitching,
      fastrack: draft.speed === 'fastrack',
      couponDiscount: couponDiscount(coupon, stitching),
      itemsLabel: itemsLabel || undefined,
    }),
    visitDate: visitDates.find(d => d.id === draft.visitDateId) ?? visitDates[0],
    timeSlot: timeSlots.find(t => t.id === draft.timeSlotId) ?? timeSlots[0],
  };
}

/** The chosen reference photo — the customer's upload or one of the examples. */
export function referenceImage(design: DesignChoice): ImageSourcePropType | undefined {
  if (design.referencePhoto === UPLOADED_PHOTO) return design.uploadedPhoto ? { uri: design.uploadedPhoto } : undefined;
  return referencePhotos.find(p => p.id === design.referencePhoto)?.image;
}

/** "As per reference photo" when a photo is chosen, else "Design discussed at home visit". */
export function designLabel(design: DesignChoice): string {
  return design.referencePhoto ? DESIGN_FROM_PHOTO : DESIGN_AT_VISIT;
}

/** Bill lines the customer sees for a quote, with the coupon as a negative line. */
export function quoteBillLines(summary: BookingSummary, couponCode?: string | null) {
  const { quote } = summary;
  return quote.discount > 0 && couponCode
    ? [...quote.customerLines, { label: `Coupon ${couponCode}`, amount: -quote.discount }]
    : quote.customerLines;
}

/** "Priya" — the people label a new booking starts with. */
export const firstNameOf = (name: string) => name.trim().split(/\s+/)[0] || name;
export const customerFirstName = () => firstNameOf(currentUser.name);

export type BookingContext = {
  /** Where the tailor visits (the address picked for the booking). */
  visitAddress?: string;
  /** Customer's full name (profile). */
  customerName?: string;
};

/** The order a confirmed booking creates (status `request` — the boutique still has to accept). */
export function buildBookingOrder(
  draft: BookingDraft,
  orderNumber: number,
  bookedOn: string,
  context: BookingContext = {},
): Order | null {
  const summary = summarizeBooking(draft);
  if (summary.count === 0) return null;
  const boutique = getBoutique(draft.boutiqueId);
  const id = orderIdFor(orderNumber);
  const design = [summary.designLevelsLabel, designLabel(draft.design)].filter(Boolean).join(' · ');
  const coupon = summary.quote.discount > 0 ? summary.coupon?.code : undefined;
  const firstName = context.customerName ? firstNameOf(context.customerName) : customerFirstName();
  return {
    id,
    item: summary.itemsLabel,
    // Only the customer is known at booking — the tailor records everyone else at the visit.
    details: [firstName, design].join(' · '),
    design,
    instructions: draft.design.instructions.trim() || undefined,
    coupon,
    boutique: boutique.name,
    boutiqueId: boutique.id,
    boutiqueImage: boutique.image,
    image: summary.lines[0].service.image,
    status: 'request',
    fastrack: draft.speed === 'fastrack',
    bill: quoteBillLines(summary, coupon),
    bookedOn,
    visit: {
      date: summary.visitDate.label,
      time: summary.timeSlot.label,
      code: visitCodeFor(id),
      address: context.visitAddress ?? homeVisitAddress,
    },
    tailor: tailorFor(boutique.id),
  };
}
