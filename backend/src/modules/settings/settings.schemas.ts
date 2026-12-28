import { MAX_VISIT_SLOTS, SETTING_LIMITS, VISIT_SLOT_PATTERN, type AppSettings, type NumericSettingKey } from '../../contract/index.js';
import { Messages } from '../../lib/messages.js';
import { z } from '../../lib/zod.js';

const whole = (key: NumericSettingKey) => {
  const [min, max] = SETTING_LIMITS[key];
  return z.number().int('Enter a whole number.').min(min, `Use ${min}–${max}.`).max(max, `Use ${min}–${max}.`);
};

const slot = z
  .string()
  .trim()
  .toUpperCase()
  .transform(v => v.replace(/\s+/g, ' '))
  .refine(v => VISIT_SLOT_PATTERN.test(v), Messages.slotFormat);

/** PATCH /admin/settings — send only what changed. */
export const settingsPatch = z
  .object({
    commissionPct: whole('commissionPct'),
    advancePct: whole('advancePct'),
    homeVisitFee: whole('homeVisitFee'),
    freeVisitFrom: whole('freeVisitFrom'),
    fastrackFee: whole('fastrackFee'),
    designChangeFrom: whole('designChangeFrom'),
    withdrawalsPerWeek: whole('withdrawalsPerWeek'),
    defaultDressCommissionPct: whole('defaultDressCommissionPct'),
    serviceRadiusKm: whole('serviceRadiusKm'),
    freeBookings: whole('freeBookings'),
    securityDeposit: whole('securityDeposit'),
    referralReward: whole('referralReward'),
    scratchMin: whole('scratchMin'),
    scratchMax: whole('scratchMax'),
    cashOnDelivery: z.boolean(),
    vendorSelfSignup: z.boolean(),
    dressApproval: z.boolean(),
    deliveryPartners: z.boolean(),
    commissionOnFreeBookings: z.boolean(),
    visitSlots: z
      .array(slot)
      .min(1, Messages.slotsNeeded)
      .max(MAX_VISIT_SLOTS)
      .refine(list => new Set(list).size === list.length, Messages.slotsDuplicate),
    mapsKey: z
      .string()
      .trim()
      .max(200, Messages.mapsKeyFormat)
      .refine(v => v === '' || /^[A-Za-z0-9_-]{20,200}$/.test(v), Messages.mapsKeyFormat),
  })
  .partial()
  .strict();

export type SettingsPatch = z.output<typeof settingsPatch>;

/** Plain words for the activity log: "Advance after measurements 40% → 50%". */
const LABELS: { [K in keyof AppSettings]: [label: string, unit: '%' | '₹' | 'km' | 'x' | 'on' | 'key'] } = {
  commissionPct: ['Tailoring commission', '%'],
  advancePct: ['Advance after measurements', '%'],
  homeVisitFee: ['Home visit fee', '₹'],
  freeVisitFrom: ['Free home visit from', '₹'],
  fastrackFee: ['Express delivery fee', '₹'],
  designChangeFrom: ['Design modification from', '₹'],
  cashOnDelivery: ['Cash at delivery', 'on'],
  vendorSelfSignup: ['Boutique self sign-up', 'on'],
  dressApproval: ['Dress approval', 'on'],
  deliveryPartners: ['Delivery partners', 'on'],
  withdrawalsPerWeek: ['Withdrawals per week', 'x'],
  defaultDressCommissionPct: ['Dress commission for new boutiques', '%'],
  serviceRadiusKm: ['Service area', 'km'],
  freeBookings: ['Free bookings for new boutiques', 'x'],
  commissionOnFreeBookings: ['Commission on free bookings', 'on'],
  securityDeposit: ['Security deposit', '₹'],
  visitSlots: ['Home visit slots', 'x'],
  mapsKey: ['Google Maps key', 'key'],
  referralReward: ['Referral reward', '₹'],
  scratchMin: ['Scratch card lowest', '₹'],
  scratchMax: ['Scratch card highest', '₹'],
};

const show = (value: unknown, unit: string) => {
  // Never the key itself in the log: its last 4 characters are enough to tell keys apart.
  if (unit === 'key') return value ? `…${String(value).slice(-4)}` : 'none';
  if (typeof value === 'boolean') return value ? 'on' : 'off';
  if (Array.isArray(value)) return value.join(', ');
  if (unit === '₹') return `₹${Number(value).toLocaleString('en-IN')}`;
  if (unit === '%') return `${value}%`;
  if (unit === 'km') return `${value} km`;
  return String(value);
};

/** The settings that really change, and a sentence for the activity log. */
export function describeChanges(before: AppSettings, patch: SettingsPatch) {
  const changed = (Object.keys(patch) as (keyof AppSettings)[]).filter(k => JSON.stringify(patch[k]) !== JSON.stringify(before[k]));
  const summary = changed
    .map(k => `${LABELS[k][0]} ${show(before[k], LABELS[k][1])} → ${show(patch[k], LABELS[k][1])}`)
    .join(' · ');
  return { changed, summary: summary.length > 290 ? `${summary.slice(0, 287)}…` : summary };
}
