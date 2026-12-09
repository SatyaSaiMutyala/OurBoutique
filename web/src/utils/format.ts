/** ₹1,500 · ₹1,00,000 — Indian digit grouping. */
export function formatINR(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  const [int, dec] = Math.abs(rounded).toString().split('.');
  const last3 = int.slice(-3);
  const rest = int.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  const grouped = rest ? `${rest},${last3}` : last3;
  return `${rounded < 0 ? '-' : ''}₹${grouped}${dec ? `.${dec.padEnd(2, '0')}` : ''}`;
}

/** 9876543210 → +91 98765 43210 */
export const formatPhone = (digits: string) =>
  `+91 ${digits.length > 5 ? `${digits.slice(0, 5)} ${digits.slice(5)}` : digits}`;

/** 3.5 → 3.5"  ·  36 → 36" */
export const formatInches = (v: number) => `${Number.isInteger(v) ? v : v.toFixed(1)}"`;

/** 1240 → "1,240" */
export const formatCount = (n: number) => formatINR(n).slice(1);
