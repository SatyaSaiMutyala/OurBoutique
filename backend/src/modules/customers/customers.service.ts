import { randomInt } from 'node:crypto';
import { prisma } from '../../db/prisma.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { conflict, notFound } from '../../lib/ApiError.js';
import { Messages } from '../../lib/messages.js';
import type { z } from '../../lib/zod.js';
import { MAX_ADDRESSES, MAX_SAVED_BOUTIQUES, type addressBody, type addressPatch } from './customers.schemas.js';

/** "+919876543210" → "9876543210" (how the apps and the admin panel show and type numbers). */
export const localPhone = (phone: string) => (phone.startsWith('+91') ? phone.slice(3) : phone);

export const customerSelect = {
  id: true,
  phone: true,
  name: true,
  email: true,
  area: true,
  city: true,
  referralCode: true,
  pushOn: true,
  rewardsBalance: true,
  status: true,
  lastLoginAt: true,
  createdAt: true,
} satisfies Prisma.CustomerSelect;
type CustomerRow = Prisma.CustomerGetPayload<{ select: typeof customerSelect }>;

export const addressSelect = {
  id: true,
  label: true,
  flat: true,
  line1: true,
  area: true,
  city: true,
  pincode: true,
  latitude: true,
  longitude: true,
  isDefault: true,
} satisfies Prisma.CustomerAddressSelect;
type AddressRow = Prisma.CustomerAddressGetPayload<{ select: typeof addressSelect }>;

/** Default first, then the order they were added. */
export const addressOrder: Prisma.CustomerAddressOrderByWithRelationInput[] = [{ isDefault: 'desc' }, { createdAt: 'asc' }];

export const addressView = (a: AddressRow) => ({
  id: a.id,
  label: a.label,
  flat: a.flat,
  line1: a.line1,
  area: a.area,
  city: a.city,
  pincode: a.pincode,
  latitude: a.latitude,
  longitude: a.longitude,
  isDefault: a.isDefault,
});
export type AddressView = ReturnType<typeof addressView>;

/** The customer's own profile (website + customer app). */
export const profileView = (c: CustomerRow) => ({
  id: c.id,
  phone: localPhone(c.phone),
  name: c.name,
  email: c.email,
  area: c.area,
  city: c.city,
  referralCode: c.referralCode,
  /** Her Notifications switch: off = no push (the in-app list still fills). */
  pushOn: c.pushOn,
  /** Comes off her next booking (scratch cards, referrals). */
  rewardsBalance: c.rewardsBalance,
  joinedOn: c.createdAt.toISOString(),
});

/** A customer in the admin panel. The detail adds `addresses`. */
export const adminView = (c: CustomerRow) => ({
  ...profileView(c),
  status: c.status,
  lastLoginAt: c.lastLoginAt?.toISOString() ?? null,
});

const CODE_LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** "PRIYA100"-style code from the first name (or "MSB" + letters when the name isn't known yet), unique. */
export async function newReferralCode(name?: string | null, db: Prisma.TransactionClient = prisma): Promise<string> {
  const word = (name ?? '').split(/\s+/)[0]!.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 10);
  for (let i = 0; i < 8; i++) {
    const code = word.length >= 2
      ? `${word}${randomInt(100, 1000)}`
      : `MSB${Array.from({ length: 6 }, () => CODE_LETTERS[randomInt(CODE_LETTERS.length)]).join('')}`;
    // Not someone else's code, and not one of the admin's coupons (the same box takes both).
    const [taken, coupon] = await Promise.all([db.customer.findUnique({ where: { referralCode: code }, select: { id: true } }), db.coupon.findUnique({ where: { code }, select: { code: true } })]);
    if (!taken && !coupon) return code;
  }
  return `MSB${Date.now().toString(36).toUpperCase()}`.slice(0, 16);
}

export async function assertPhoneFree(phone: string, exceptId?: string) {
  const other = await prisma.customer.findUnique({ where: { phone }, select: { id: true } });
  if (other && other.id !== exceptId) throw conflict(Messages.customerPhoneTaken, 'phone_taken');
}

export async function findCustomer(id: string) {
  const c = await prisma.customer.findUnique({ where: { id }, select: customerSelect });
  if (!c) throw notFound(Messages.customerNotFound);
  return c;
}

/* ─── Addresses ──────────────────────────────────────────────── */

export async function listAddresses(customerId: string) {
  const rows = await prisma.customerAddress.findMany({ where: { customerId }, select: addressSelect, orderBy: addressOrder });
  return rows.map(addressView);
}

/** The first address is the default; a new default takes over from the old one. */
export async function addAddress(customerId: string, body: z.output<typeof addressBody>) {
  return prisma.$transaction(async tx => {
    const count = await tx.customerAddress.count({ where: { customerId } });
    if (count >= MAX_ADDRESSES) throw conflict(Messages.addressLimit(MAX_ADDRESSES), 'address_limit');
    const isDefault = count === 0 || body.isDefault === true;
    if (isDefault) await tx.customerAddress.updateMany({ where: { customerId, isDefault: true }, data: { isDefault: false } });
    const row = await tx.customerAddress.create({ data: { ...body, flat: body.flat ?? null, customerId, isDefault }, select: addressSelect });
    return addressView(row);
  });
}

/** One address always stays the default: `isDefault: false` on the default one is ignored. */
export async function updateAddress(customerId: string, id: string, body: z.output<typeof addressPatch>) {
  return prisma.$transaction(async tx => {
    const before = await tx.customerAddress.findFirst({ where: { id, customerId }, select: { isDefault: true } });
    if (!before) throw notFound(Messages.addressNotFound);
    const { isDefault, ...fields } = body;
    const makeDefault = isDefault === true && !before.isDefault;
    if (makeDefault) await tx.customerAddress.updateMany({ where: { customerId, isDefault: true }, data: { isDefault: false } });
    const row = await tx.customerAddress.update({ where: { id }, data: { ...fields, ...(makeDefault ? { isDefault: true } : {}) }, select: addressSelect });
    return { address: addressView(row), madeDefault: makeDefault };
  });
}

/** Removing the default makes the oldest remaining address the default. */
export async function removeAddress(customerId: string, id: string) {
  await prisma.$transaction(async tx => {
    const row = await tx.customerAddress.findFirst({ where: { id, customerId }, select: { isDefault: true } });
    if (!row) throw notFound(Messages.addressNotFound);
    await tx.customerAddress.delete({ where: { id } });
    if (row.isDefault) {
      const next = await tx.customerAddress.findFirst({ where: { customerId }, orderBy: { createdAt: 'asc' }, select: { id: true } });
      if (next) await tx.customerAddress.update({ where: { id: next.id }, data: { isDefault: true } });
    }
  });
}

/* ─── Saved boutiques ────────────────────────────────────────── */

/** Ids of live boutiques, newest first (a boutique that is blocked later drops out until it is back). */
export async function savedBoutiqueIds(customerId: string) {
  const rows = await prisma.savedBoutique.findMany({
    where: { customerId, boutique: { partner: { status: 'active' } } },
    orderBy: { createdAt: 'desc' },
    select: { boutiqueId: true },
  });
  return rows.map(r => r.boutiqueId);
}

/** Saving twice is fine (the first save keeps its place). */
export async function saveBoutique(customerId: string, boutiqueId: string) {
  const existing = await prisma.savedBoutique.findUnique({ where: { customerId_boutiqueId: { customerId, boutiqueId } }, select: { boutiqueId: true } });
  if (existing) return;
  const live = await prisma.boutique.findFirst({ where: { id: boutiqueId, partner: { status: 'active' } }, select: { id: true } });
  if (!live) throw notFound(Messages.boutiqueNotFound);
  const count = await prisma.savedBoutique.count({ where: { customerId } });
  if (count >= MAX_SAVED_BOUTIQUES) throw conflict(Messages.savedLimit(MAX_SAVED_BOUTIQUES), 'saved_limit');
  try {
    await prisma.savedBoutique.create({ data: { customerId, boutiqueId } });
  } catch (err) {
    // Two taps at once: the other one saved it.
    if ((err as { code?: string }).code !== 'P2002') throw err;
  }
}

export async function unsaveBoutique(customerId: string, boutiqueId: string) {
  await prisma.savedBoutique.deleteMany({ where: { customerId, boutiqueId } });
}
