import {
  DEFAULT_DAY,
  DEFAULT_INSTRUCTIONS,
  DEFAULT_QUANTITIES,
  DEFAULT_REFERENCE,
  DEFAULT_SLOT,
} from '../data/booking';
import { findBoutique } from '../data/boutiques';
import { findLook } from '../data/looks';
import type { Speed } from '../types/models';

/* ─── State ──────────────────────────────────────────────────── */

export type BookingDraft = {
  boutiqueId: string;
  /** item id → qty */
  quantities: Record<string, number>;
  /** item id → design level id (the admin's levels for its service; missing = Basic). */
  designs: Record<string, string>;
  /** Index into REFERENCE_PHOTOS, or null when none / own upload used. */
  referenceIndex: number | null;
  /** Look picked from "Get this stitched" (shown as the reference photo). */
  referenceLookId: string | null;
  /** Object URL of a photo the customer uploaded. */
  uploadedReference: string | null;
  instructions: string;
  dayIndex: number;
  slotIndex: number;
  speed: Speed;
  couponCode: string | null;
  /** Saved address (Account → Addresses) the tailor visits; null = the default saved address. */
  addressId: string | null;
};

export type State = {
  /** A login is kept in this browser (services/api/session). The profile and orders come from the API. */
  signedIn: boolean;
  booking: BookingDraft;
};

const freshBooking = (boutiqueId = 'sri-vani'): BookingDraft => ({
  boutiqueId,
  quantities: { ...DEFAULT_QUANTITIES },
  designs: {},
  referenceIndex: DEFAULT_REFERENCE,
  referenceLookId: null,
  uploadedReference: null,
  instructions: DEFAULT_INSTRUCTIONS,
  dayIndex: DEFAULT_DAY,
  slotIndex: DEFAULT_SLOT,
  speed: 'standard',
  couponCode: null,
  addressId: null,
});

export const initialState: State = {
  signedIn: false,
  booking: freshBooking(),
};

export type Action =
  | { type: 'signIn' }
  | { type: 'signOut' }
  | { type: 'booking/patch'; patch: Partial<BookingDraft> }
  /** `serviceId` (a style picked on Book Tailor) is preselected when the boutique offers it. */
  | { type: 'booking/selectBoutique'; boutiqueId: string; serviceId?: string }
  | { type: 'booking/setQty'; serviceId: string; qty: number }
  | { type: 'booking/setDesign'; serviceId: string; levelId: string }
  | { type: 'booking/startFromLook'; lookId: string }
  | { type: 'booking/reset' };

export function reducer(state: State, action: Action): State {
  const b = state.booking;
  switch (action.type) {
    case 'signIn':
      return { ...state, signedIn: true };
    case 'signOut':
      return { ...state, signedIn: false };
    case 'booking/patch':
      return { ...state, booking: { ...b, ...action.patch } };
    case 'booking/selectBoutique': {
      const same = action.boutiqueId === b.boutiqueId;
      let quantities = same ? b.quantities : { ...DEFAULT_QUANTITIES };
      const sid = action.serviceId;
      const offered = !!sid && !!findBoutique(action.boutiqueId)?.services.some(s => s.id === sid);
      // A style picked on Book Tailor becomes the booking's item (unless it is already in the cart).
      if (sid && offered && !(quantities[sid] > 0)) quantities = { [sid]: 1 };
      if (same && quantities === b.quantities) return state;
      return { ...state, booking: { ...b, boutiqueId: action.boutiqueId, quantities, designs: same ? b.designs : {} } };
    }
    case 'booking/setQty':
      return {
        ...state,
        booking: { ...b, quantities: { ...b.quantities, [action.serviceId]: Math.max(0, Math.min(20, action.qty)) } },
      };
    case 'booking/setDesign':
      return { ...state, booking: { ...b, designs: { ...b.designs, [action.serviceId]: action.levelId } } };
    case 'booking/startFromLook': {
      const look = findLook(action.lookId);
      if (!look) return state;
      const boutique = findBoutique(look.boutiqueId);
      const service = boutique?.services.find(s => s.id === look.categoryId) ?? boutique?.services[0];
      return {
        ...state,
        booking: {
          ...freshBooking(look.boutiqueId),
          addressId: b.addressId,
          quantities: service ? { [service.id]: 1 } : { ...DEFAULT_QUANTITIES },
          referenceLookId: look.id,
          referenceIndex: null,
        },
      };
    }
    case 'booking/reset':
      // The visit address the customer chose is kept for her next booking.
      return { ...state, booking: { ...freshBooking(b.boutiqueId), addressId: b.addressId } };
  }
}
