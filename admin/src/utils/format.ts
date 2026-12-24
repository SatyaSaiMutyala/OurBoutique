/** ₹1,500 */
export const inr = (n: number) => `${n < 0 ? '−' : ''}₹${Math.abs(Math.round(n)).toLocaleString('en-IN')}`;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const parse = (iso: string) => new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);

/** "Wed, 3 Dec 2026" */
export function dateLabel(iso: string | undefined): string {
  if (!iso) return '–';
  const d = parse(iso);
  return `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/** "3 Dec, 4:30 PM" */
export function dateTimeLabel(iso: string | undefined): string {
  if (!iso) return '–';
  const d = parse(iso);
  const h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, '0');
  return `${d.getDate()} ${MONTHS[d.getMonth()]}, ${((h + 11) % 12) + 1}:${m} ${h < 12 ? 'AM' : 'PM'}`;
}

/** "2026-12-24" for a date input. */
export const isoDay = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** "now" of the static demo, so every date filter and "today" count lines up with the sample data. */
export const DEMO_NOW = '2026-12-24T11:00:00';
export const DEMO_TODAY = DEMO_NOW.slice(0, 10);

export const nowIso = () => DEMO_NOW;

/** "+91 98765 43210" */
export const phoneLabel = (p: string) => (p.length === 10 ? `+91 ${p.slice(0, 5)} ${p.slice(5)}` : p);

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0]!.toUpperCase())
    .join('');

export const PHONE_PATTERN = /^[6-9]\d{9}$/;
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
