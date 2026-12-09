import type { IconName } from '../components/common';
import type { Address } from '../types/models';

/** Dummy onboarding data (UI-only — no API calls yet). */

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
  otpLength: 4,
  /** Seconds shown next to "Auto-reading SMS…" */
  otpAutoReadSeconds: 24,
} as const;

/** Pre-filled demo values (match the design's initial state). */
export const authDemo = {
  phone: '9876543210',
  otp: '48',
} as const;

export type AddressLabelOption = { id: Address['label']; label: string; icon: IconName };

export const addressLabelOptions: AddressLabelOption[] = [
  { id: 'Home', label: 'Home', icon: 'home' },
  { id: 'Work', label: 'Work', icon: 'store' },
  { id: 'Other', label: 'Other', icon: 'mapPin' },
];
