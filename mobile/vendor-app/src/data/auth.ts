/** Dummy partner sign-in data (UI-only — no API calls yet). */

export const authConfig = {
  countryCode: '+91',
  countryFlag: '🇮🇳',
  phoneLength: 10,
  otpLength: 4,
  /** Seconds shown next to "Auto-reading SMS…" */
  otpAutoReadSeconds: 24,
} as const;

/** Pre-filled demo values (match the design's initial state). */
export const authDemo = {
  phone: '9876543210',
  otp: '48',
} as const;
