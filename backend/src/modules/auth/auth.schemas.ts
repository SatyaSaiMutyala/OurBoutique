import { phoneField } from '../../lib/phone.js';
import { z } from '../../lib/zod.js';

export const otpApp = z.enum(['customer', 'partner']);

export const requestOtpBody = z.object({ phone: phoneField, app: otpApp });

export const verifyOtpBody = z.object({
  phone: phoneField,
  app: otpApp,
  code: z.string({ error: 'Enter the 4-digit code.' }).trim().regex(/^\d{4}$/, 'Enter the 4-digit code.'),
});

export const adminLoginBody = z.object({
  email: z.email().trim().toLowerCase().max(120),
  password: z.string().min(1, 'Enter your password.').max(200),
});

export const refreshBody = z.object({ refreshToken: z.string().min(20, 'Please log in again.').max(200) });

export const logoutBody = z.object({
  refreshToken: z.string().min(20).max(200).optional(),
  /** This phone's push token, so it stops getting notifications for the account. */
  deviceToken: z.string().max(255).optional(),
});
