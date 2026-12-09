import {
  DEFAULT_DAY,
  DEFAULT_INSTRUCTIONS,
  DEFAULT_NECK,
  DEFAULT_QUANTITIES,
  DEFAULT_REFERENCE,
  DEFAULT_SLOT,
} from '../data/booking';
import { NEXT_ORDER_NUMBER, nextStatus, type OrderEvent } from '../contract';
import { findBoutique } from '../data/boutiques';
import { findLook } from '../data/looks';
import { seedOrders } from '../data/orders';
import { currentUser, savedPeople } from '../data/user';
import type { Order, PersonMeasurements, Speed, User } from '../types/models';

/* ─── State ──────────────────────────────────────────────────── */

export type BookingDraft = {
  boutiqueId: string;
  /** serviceId → qty */
  quantities: Record<string, number>;
  people: PersonMeasurements[];
  activePersonId: string;
  neckIndex: number;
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
};

export type State = {
  signedIn: boolean;
  user: User;
  orders: Order[];
  booking: BookingDraft;
  nextOrderNumber: number;
};

const freshBooking = (boutiqueId = 'sri-vani'): BookingDraft => ({
  boutiqueId,
  quantities: { ...DEFAULT_QUANTITIES },
  people: savedPeople.map(p => ({ ...p, values: [...p.values] })),
  activePersonId: savedPeople[0].id,
  neckIndex: DEFAULT_NECK,
  referenceIndex: DEFAULT_REFERENCE,
  referenceLookId: null,
  uploadedReference: null,
  instructions: DEFAULT_INSTRUCTIONS,
  dayIndex: DEFAULT_DAY,
  slotIndex: DEFAULT_SLOT,
  speed: 'standard',
  couponCode: null,
});

export const initialState: State = {
  signedIn: true,
  user: currentUser,
  orders: seedOrders,
  booking: freshBooking(),
  nextOrderNumber: NEXT_ORDER_NUMBER,
};

export type Action =
  | { type: 'signIn' }
  | { type: 'signOut' }
  | { type: 'booking/patch'; patch: Partial<BookingDraft> }
  | { type: 'booking/selectBoutique'; boutiqueId: string }
  | { type: 'booking/setQty'; serviceId: string; qty: number }
  | { type: 'booking/setMeasurement'; personId: string; field: number; value: number }
  | { type: 'booking/setPersonValues'; personId: string; values: number[] }
  | { type: 'booking/addPerson'; person: PersonMeasurements }
  | { type: 'booking/removePerson'; personId: string }
  | { type: 'booking/startFromLook'; lookId: string }
  | { type: 'booking/reset' }
  | { type: 'orders/add'; order: Order }
  | { type: 'orders/patch'; id: string; patch: Partial<Order> }
  /** Lifecycle transition through the contract; ignored when `nextStatus` does not allow it. */
  | { type: 'orders/event'; id: string; event: OrderEvent; patch?: Partial<Omit<Order, 'status'>> };

export function reducer(state: State, action: Action): State {
  const b = state.booking;
  switch (action.type) {
    case 'signIn':
      return { ...state, signedIn: true };
    case 'signOut':
      return { ...state, signedIn: false };
    case 'booking/patch':
      return { ...state, booking: { ...b, ...action.patch } };
    case 'booking/selectBoutique':
      return action.boutiqueId === b.boutiqueId
        ? state
        : { ...state, booking: { ...b, boutiqueId: action.boutiqueId, quantities: { ...DEFAULT_QUANTITIES } } };
    case 'booking/setQty':
      return {
        ...state,
        booking: { ...b, quantities: { ...b.quantities, [action.serviceId]: Math.max(0, Math.min(20, action.qty)) } },
      };
    case 'booking/setMeasurement':
      return {
        ...state,
        booking: {
          ...b,
          people: b.people.map(p =>
            p.id === action.personId
              ? { ...p, values: p.values.map((v, i) => (i === action.field ? Math.max(0, action.value) : v)) }
              : p,
          ),
        },
      };
    case 'booking/setPersonValues':
      return {
        ...state,
        booking: { ...b, people: b.people.map(p => (p.id === action.personId ? { ...p, values: [...action.values] } : p)) },
      };
    case 'booking/addPerson':
      return { ...state, booking: { ...b, people: [...b.people, action.person], activePersonId: action.person.id } };
    case 'booking/removePerson': {
      const people = b.people.filter(p => p.id !== action.personId);
      if (people.length === 0) return state;
      return {
        ...state,
        booking: { ...b, people, activePersonId: b.activePersonId === action.personId ? people[0].id : b.activePersonId },
      };
    }
    case 'booking/startFromLook': {
      const look = findLook(action.lookId);
      if (!look) return state;
      const boutique = findBoutique(look.boutiqueId);
      const service = boutique?.services.find(s => s.id === look.categoryId) ?? boutique?.services[0];
      return {
        ...state,
        booking: {
          ...freshBooking(look.boutiqueId),
          quantities: service ? { [service.id]: 1 } : { ...DEFAULT_QUANTITIES },
          referenceLookId: look.id,
          referenceIndex: null,
        },
      };
    }
    case 'booking/reset':
      return { ...state, booking: freshBooking(b.boutiqueId) };
    case 'orders/add':
      return { ...state, orders: [action.order, ...state.orders], nextOrderNumber: state.nextOrderNumber + 1 };
    case 'orders/patch':
      return { ...state, orders: state.orders.map(o => (o.id === action.id ? { ...o, ...action.patch } : o)) };
    case 'orders/event': {
      const { id, event, patch } = action;
      let changed = false;
      const orders = state.orders.map(o => {
        if (o.id !== id) return o;
        const status = nextStatus(o.status, event);
        if (!status) return o;
        changed = true;
        return { ...o, ...patch, status };
      });
      return changed ? { ...state, orders } : state;
    }
  }
}
