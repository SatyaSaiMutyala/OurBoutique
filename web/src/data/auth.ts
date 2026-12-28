import type { IconName } from '../components/common/iconPaths';

/** The API sends the code (and, on test servers only, tells the site the test code to show). */
export const OTP_LENGTH = 4;

/** Indian mobile: 10 digits starting 6–9. */
export const PHONE_PATTERN = /^[6-9]\d{9}$/;

export const LOGIN_COPY = {
  headline: 'Perfect fit, stitched at home.',
  sub: 'Log in to book verified tailors, track your orders and keep everyone’s measurements in one place.',
  phoneTitle: 'Log in or sign up',
  phoneSub: 'We’ll send a 4-digit OTP to your mobile number.',
  otpTitle: 'Enter the OTP',
  terms: 'By continuing you agree to our Terms & Privacy policy.',
  phoneError: 'Enter a valid 10-digit mobile number',
  nameTitle: 'What should we call you?',
  nameSub: 'Your tailor and boutique will see this name on your bookings.',
  nameError: 'Enter your name (at least 2 letters)',
} as const;

export type TrustBullet = { icon: IconName; title: string; sub: string };

export const LOGIN_TRUST: TrustBullet[] = [
  { icon: 'shieldCheck', title: 'Secure visit code', sub: 'Share it only with your verified tailor' },
  { icon: 'home', title: 'Tailor comes home', sub: 'Measurements & fabric pickup at your door' },
  { icon: 'zap', title: 'Fastrack in 24 hrs', sub: 'When you need your outfit tomorrow' },
];
