import { FASTRACK_FEE, PLATFORM_SETTINGS } from '../contract';
import { images } from '../assets/images';

/**
 * Booking steps (stepper on Book + Review pages). Booking is free → last step is "Confirm".
 * No measurements step: the tailor measures everyone at the home visit (partner app).
 */
export const BOOKING_STEPS = ['Choose boutique', 'Design', 'Schedule visit', 'Confirm'] as const;

/** Shown wherever the customer books — she never enters measurements herself. */
export const MEASURED_AT_VISIT_NOTE = 'Your tailor measures you at the home visit — free';

/** Example reference photos offered on the Design step. */
export const REFERENCE_PHOTOS = [
  images.looks.festiveAnarkali,
  images.looks.goldMaggamBride,
  images.looks.maggamSareeBlouse,
  images.looks.pinkChikankari,
];

export type VisitDay = { weekday: string; date: string; /** "Wed, 3 Dec" */ label: string; /** "2026-12-03" (India), what the API takes. */ iso: string };

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2026-12-03" → "Thu, 3 Dec" */
export function visitDayLabel(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return `${WEEKDAYS[d.getUTCDay()]}, ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

/** Today's date in India ("2026-12-03"), whatever the browser's time zone. */
export const todayInIndia = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

/** The next 6 days from tomorrow (India): today's slots may already be past. */
function nextVisitDays(): VisitDay[] {
  const start = new Date(`${todayInIndia()}T00:00:00Z`);
  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date(start);
    d.setUTCDate(d.getUTCDate() + i + 1);
    const iso = d.toISOString().slice(0, 10);
    return { weekday: WEEKDAYS[d.getUTCDay()], date: String(d.getUTCDate()), label: visitDayLabel(iso), iso };
  });
}

/** The days the customer can pick for a home visit (worked out when the site opens). */
export const VISIT_DAYS: VisitDay[] = nextVisitDays();

/** Home-visit slots the admin set (admin → Settings). The same array, kept current by the API config. */
export const VISIT_SLOTS: readonly string[] = PLATFORM_SETTINGS.visitSlots;

/** Slots already booked (shown struck through). */
export const FULL_SLOTS: number[] = [1];

export type SpeedOption = { id: 'standard' | 'fastrack'; label: string; sub: string; price: string; tone: string };

export const SPEED_OPTIONS: SpeedOption[] = [
  { id: 'standard', label: 'Standard', sub: 'Ready in 3–4 days', price: 'Free', tone: '#22894D' },
  {
    id: 'fastrack',
    label: 'Fastrack',
    sub: '24 working hours',
    get price() {
      return `+₹${FASTRACK_FEE.toLocaleString('en-IN')}`; // the admin's current fee
    },
    tone: '#C2187E',
  },
];

/** Design defaults: the 3rd visit day · 4:00 PM, 2nd reference photo. */
export const DEFAULT_DAY = 2;
export const DEFAULT_SLOT = 3;
export const DEFAULT_REFERENCE = 1;
export const DEFAULT_INSTRUCTIONS = 'Perfect fitting please. Add latkans at the back.';
export const DEFAULT_QUANTITIES: Record<string, number> = { blouse: 2 };
