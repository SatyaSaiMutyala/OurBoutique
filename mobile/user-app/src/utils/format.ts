/** ₹1,400 · ₹1,00,000 — Indian digit grouping (no Intl dependency). */
export function formatINR(amount: number): string {
  const [int, dec] = Math.abs(amount).toString().split('.');
  const last3 = int.slice(-3);
  const rest = int.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  const grouped = rest ? `${rest},${last3}` : last3;
  return `${amount < 0 ? '-' : ''}₹${grouped}${dec ? `.${dec}` : ''}`;
}

/** 9876543210 → 98765 43210 */
export const formatPhone = (digits: string) =>
  digits.length > 5 ? `${digits.slice(0, 5)} ${digits.slice(5)}` : digits;
