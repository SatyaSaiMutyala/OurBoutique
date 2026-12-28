import { Messages } from './messages.js';
import { z } from './zod.js';

/** "98765 43210", "+91 98765-43210", "09876543210" → "+919876543210". Null when it isn't an Indian mobile. */
export function normalizeIndianPhone(input: string): string | null {
  let digits = input.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits) ? `+91${digits}` : null;
}

/** "+919876543210" → "+91 98765 43210" */
export const displayPhone = (phone: string) => (phone.length === 13 ? `${phone.slice(0, 3)} ${phone.slice(3, 8)} ${phone.slice(8)}` : phone);

/** A form field that accepts any common way of typing an Indian mobile number and stores +91XXXXXXXXXX. */
export const phoneField = z.string({ error: Messages.phoneInvalid }).transform((value, ctx) => {
  const phone = normalizeIndianPhone(value);
  if (!phone) {
    ctx.addIssue({ code: 'custom', message: Messages.phoneInvalid });
    return z.NEVER;
  }
  return phone;
});
