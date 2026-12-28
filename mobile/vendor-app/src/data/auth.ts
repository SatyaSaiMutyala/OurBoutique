/** Partner sign-in: the number gets a code from the server (POST /auth/otp/request). */

export const authConfig = {
  countryCode: '+91',
  countryFlag: '🇮🇳',
  phoneLength: 10,
  otpLength: 4,
  /** Seconds shown next to "Auto-reading SMS…" */
  otpAutoReadSeconds: 24,
} as const;

/** Pre-filled demo number (the design's initial state); the code comes from the server. */
export const authDemo = {
  phone: '9876543210',
} as const;
