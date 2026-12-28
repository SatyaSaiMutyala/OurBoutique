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
  piecePrice,
  quoteOrder,
  REWARD_SETTINGS,
  rateCardOf,
  MAX_NOTE_LENGTH,
  type BookingRequest,
  type DesignLevel,
  type OrderQuote,
  type PiecePrice,
} from '../contract';
import { currentUser } from '../data';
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
  type TimeSlot,
  type VisitDate,
} from '../data/booking';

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
  visitDateId: defaultVisitDate(),
  timeSlotId: defaultTimeSlot(),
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
  visitDate: VisitDate;
  timeSlot: TimeSlot;
};

/** The picked day ("2026-12-03"); a day that has passed (app left open) moves to the first one offered. */
function visitDayOf(id: string): VisitDate {
  const days = visitDates();
  return days.find(d => d.id === id) ?? days[0]!;
}

const lineLabel = ({ service, quantity }: BookingLine) => (quantity > 1 ? `${service.name} × ${quantity}` : service.name);

/** A code the server accepted that isn't one of the admin's coupons is a friend's referral code. */
const referralCoupon = (code: string): Coupon => ({ code, title: 'Referral', description: 'A friend’s referral code', flat: REWARD_SETTINGS.referralReward });

/**
 * Everything the booking screens show, derived from the draft (prices via the contract's `quoteOrder`).
 * `rewardsBalance` (scratch cards, referrals) comes off the stitching left after the coupon.
 */
export function summarizeBooking(draft: BookingDraft, rewardsBalance = 0): BookingSummary {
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
  const coupon = draft.couponCode ? (findCoupon(draft.couponCode) ?? referralCoupon(draft.couponCode)) : undefined;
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
      rewards: rewardsBalance,
      itemsLabel: itemsLabel || undefined,
    }),
    visitDate: visitDayOf(draft.visitDateId),
    timeSlot: timeSlots().find(t => t.id === draft.timeSlotId) ?? timeSlots()[0]!,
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

/** Bill lines the customer sees for a quote, with the coupon and her rewards as negative lines. */
export function quoteBillLines(summary: BookingSummary, couponCode?: string | null) {
  const { quote } = summary;
  return [
    ...quote.customerLines,
    ...(quote.discount > 0 && couponCode ? [{ label: `Coupon ${couponCode}`, amount: -quote.discount }] : []),
    ...(quote.rewards > 0 ? [{ label: 'Rewards', amount: -quote.rewards }] : []),
  ];
}

/** "Priya" — the people label a new booking starts with. */
export const firstNameOf = (name: string) => name.trim().split(/\s+/)[0] || name;
export const customerFirstName = () => firstNameOf(currentUser.name);

/** The bundled example photos, as the API names them ("asset:gallery/ref1"). */
const REFERENCE_ASSETS: Record<string, string> = { 'ref-1': 'asset:gallery/ref1', 'ref-2': 'asset:gallery/ref2', 'ref-3': 'asset:gallery/ref3' };

/** The example photo the draft points at, as the API names it (null for none or her own upload). */
export const referenceAssetOf = (design: DesignChoice): string | null =>
  design.referencePhoto && design.referencePhoto !== UPLOADED_PHOTO ? (REFERENCE_ASSETS[design.referencePhoto] ?? null) : null;

export type BookingContext = {
  /** The visit address (her default address) — the API takes its id. */
  addressId: string;
  /** Customer's full name (profile): each piece is for her until the tailor records everyone at the visit. */
  customerName?: string;
  /** An upload id (her own photo) or an example "asset:…" picture. */
  referencePhoto?: string | null;
};

/** What the app sends to book (POST /me/orders): one item per piece. Null for an empty cart. */
export function buildBookingRequest(draft: BookingDraft, context: BookingContext): BookingRequest | null {
  const summary = summarizeBooking(draft);
  if (summary.count === 0) return null;
  const person = context.customerName ? firstNameOf(context.customerName) : customerFirstName();
  // The chips are already written into the instructions ("… Add lining.").
  const notes = draft.design.instructions.trim().slice(0, MAX_NOTE_LENGTH);
  return {
    boutiqueId: draft.boutiqueId,
    items: summary.lines.flatMap(l =>
      Array.from({ length: l.quantity }, () => ({ itemId: l.service.itemId, person, designLevelId: l.level?.id ?? defaultDesignLevel(l.service.itemId) })),
    ),
    fastrack: draft.speed === 'fastrack',
    couponCode: draft.couponCode,
    visit: { date: summary.visitDate.id, time: summary.timeSlot.label },
    addressId: context.addressId,
    referencePhoto: context.referencePhoto ?? null,
    notes: notes || null,
  };
}
