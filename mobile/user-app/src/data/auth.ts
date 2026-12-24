import type { IconName } from '../components/common';
import type { Address } from '../types/models';

export type OnboardingFeature = { id: string; label: string; icon: IconName };

/** Value props shown on the splash sheet. */
export const onboardingFeatures: OnboardingFeature[] = [
  { id: 'home-visit', label: 'Home visit', icon: 'home' },
  { id: 'perfect-fit', label: 'Perfect fit', icon: 'ruler' },
  { id: 'doorstep-delivery', label: 'Doorstep delivery', icon: 'truck' },
  { id: 'safe-payments', label: 'Safe payments', icon: 'shieldCheck' },
];

export const authConfig = {
  countryCode: '+91',
  countryFlag: '🇮🇳',
  phoneLength: 10,
  /** Indian mobile: starts 6–9. */
  phonePattern: /^[6-9]\d{9}$/,
  otpLength: 4,
  otpResendSeconds: 30,
} as const;

/** Demo only — the real OTP comes from the backend. */
export const DEMO_OTP = '1234';

export type AddressLabelOption = { id: Address['label']; label: string; icon: IconName };

export const addressLabelOptions: AddressLabelOption[] = [
  { id: 'Home', label: 'Home', icon: 'home' },
  { id: 'Work', label: 'Work', icon: 'store' },
  { id: 'Other', label: 'Other', icon: 'mapPin' },
];
