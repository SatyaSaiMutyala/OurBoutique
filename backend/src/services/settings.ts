import { prisma } from '../db/prisma.js';
import { APP_SETTINGS, type AppSettings } from '../contract/index.js';
import type { PlatformSetting } from '../generated/prisma/client.js';
import { badRequest } from '../lib/ApiError.js';
import { Messages } from '../lib/messages.js';

/**
 * Platform settings the admin controls (admin → Settings). One row in `platform_settings`.
 * Read on almost every booking, so the API keeps the row in memory and drops it on save.
 * (One API server. With several servers later, this becomes a short TTL or a shared cache.)
 */
const ROW_ID = 'platform';
let cached: AppSettings | null = null;

function view(row: PlatformSetting): AppSettings {
  const slots = Array.isArray(row.visitSlots) ? row.visitSlots.filter((s): s is string => typeof s === 'string') : [];
  return {
    commissionPct: row.commissionPct,
    advancePct: row.advancePct,
    homeVisitFee: row.homeVisitFee,
    freeVisitFrom: row.freeVisitFrom,
    fastrackFee: row.fastrackFee,
    designChangeFrom: row.designChangeFrom,
    cashOnDelivery: row.cashOnDelivery,
    vendorSelfSignup: row.vendorSelfSignup,
    dressApproval: row.dressApproval,
    deliveryPartners: row.deliveryPartners,
    withdrawalsPerWeek: row.withdrawalsPerWeek,
    defaultDressCommissionPct: row.defaultDressCommissionPct,
    serviceRadiusKm: row.serviceRadiusKm,
    freeBookings: row.freeBookings,
    commissionOnFreeBookings: row.commissionOnFreeBookings,
    securityDeposit: row.securityDeposit,
    visitSlots: slots,
    mapsKey: row.mapsKey,
    referralReward: row.referralReward,
    scratchMin: row.scratchMin,
    scratchMax: row.scratchMax,
  };
}

/** The saved settings. A fresh database starts from the defaults in shared/contract. */
export async function platformSettings(): Promise<AppSettings> {
  if (cached) return cached;
  const row = await prisma.platformSetting.upsert({ where: { id: ROW_ID }, create: { id: ROW_ID, ...APP_SETTINGS }, update: {} });
  cached = view(row);
  return cached;
}

/** Saves the admin's changes (already validated) and returns the full settings. */
export async function saveSettings(patch: Partial<AppSettings>): Promise<AppSettings> {
  const row = await prisma.platformSetting.upsert({ where: { id: ROW_ID }, create: { id: ROW_ID, ...APP_SETTINGS, ...patch }, update: { ...patch } });
  cached = view(row);
  return cached;
}

/** Handing an order to one of our delivery partners needs them switched on (admin → Settings). */
export async function assertDeliveryPartnersOn() {
  if (!(await platformSettings()).deliveryPartners) throw badRequest(Messages.deliveryPartnersOff, 'delivery_partners_off');
}

/** Tests clear the tables between runs. */
export function forgetSettings() {
  cached = null;
}
