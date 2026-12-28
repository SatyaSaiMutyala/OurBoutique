import { randomInt } from 'node:crypto';
import { bankOf } from '../wallet/bank.js';
import { env } from '../../config/env.js';
import type { BoutiqueCard, BoutiqueDetail, BoutiqueStatus, DepositStatus, RateCard } from '../../contract/index.js';
import { prisma } from '../../db/prisma.js';
import type { Prisma } from '../../generated/prisma/client.js';
import type { PartnerStatus } from '../../generated/prisma/enums.js';
import { conflict, invalid, notFound } from '../../lib/ApiError.js';
import { Messages } from '../../lib/messages.js';
import { platformSettings } from '../../services/settings.js';
import { slugOf } from '../services/services.service.js';

/* ─── Status words ───────────────────────────────────────────── */

/** The partner account's status, in the boutique's words (an active partner is an approved boutique). */
export const boutiqueStatus = (s: PartnerStatus): BoutiqueStatus => (s === 'active' ? 'approved' : s);
export const partnerStatus = (s: BoutiqueStatus): PartnerStatus => (s === 'approved' ? 'active' : s);

/** Customers only ever see approved boutiques. */
export const LIVE: Prisma.BoutiqueWhereInput = { partner: { status: 'active' } };

/* ─── Reading rows ───────────────────────────────────────────── */

const strings = (v: Prisma.JsonValue): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);

const rateCardInclude = {
  prices: { select: { itemId: true, price: true } },
  designCharges: { select: { serviceId: true, levelKey: true, amount: true } },
} satisfies Prisma.BoutiqueInclude;

const photosInclude = { photos: { orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] } } satisfies Prisma.BoutiqueInclude;

export const fullInclude = {
  ...rateCardInclude,
  ...photosInclude,
  partner: { select: { id: true, phone: true, status: true, lastLoginAt: true, createdAt: true } },
} satisfies Prisma.BoutiqueInclude;

type CardRow = Prisma.BoutiqueGetPayload<{ include: typeof rateCardInclude & typeof photosInclude }>;
export type FullRow = Prisma.BoutiqueGetPayload<{ include: typeof fullInclude }>;

/** Prices of items the admin still offers; charges of design levels that are still "extra". */
export async function liveMenu() {
  const services = await prisma.service.findMany({
    where: { active: true },
    select: { id: true, subServices: { select: { id: true } }, designLevels: { select: { key: true, kind: true } } },
  });
  const items = new Map<string, string>(); // item id → service id
  const extras = new Map<string, Set<string>>(); // service id → extra level keys
  for (const s of services) {
    if (s.subServices.length) s.subServices.forEach(t => items.set(t.id, s.id));
    else items.set(s.id, s.id);
    extras.set(s.id, new Set(s.designLevels.filter(l => l.kind === 'extra').map(l => l.key)));
  }
  return { items, extras };
}
export type Menu = Awaited<ReturnType<typeof liveMenu>>;

/** The boutique's rate card, only for what customers can book today. */
export function rateCardOf(row: Pick<CardRow, 'prices' | 'designCharges'>, menu: Menu): RateCard {
  const prices: RateCard['prices'] = {};
  for (const p of row.prices) if (menu.items.has(p.itemId) && p.price > 0) prices[p.itemId] = p.price;
  const designCharges: RateCard['designCharges'] = {};
  for (const c of row.designCharges) {
    if (!menu.extras.get(c.serviceId)?.has(c.levelKey)) continue;
    (designCharges[c.serviceId] ??= {})[c.levelKey] = c.amount;
  }
  return { prices, designCharges };
}

/** Straight-line distance in km (good enough to sort nearby boutiques). */
export function distanceKm(from: { lat: number; lng: number }, to: { latitude: number | null; longitude: number | null }) {
  if (to.latitude === null || to.longitude === null) return null;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(to.latitude - from.lat);
  const dLng = rad(to.longitude - from.lng);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(from.lat)) * Math.cos(rad(to.latitude)) * Math.sin(dLng / 2) ** 2;
  return Math.round(6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}

export const cityCentre = () => ({ lat: env.CITY_CENTRE_LAT, lng: env.CITY_CENTRE_LNG });

/** The first gallery photo stands in when there is no cover photo. */
const coverOf = (row: Pick<CardRow, 'image' | 'photos'>) => row.image ?? row.photos[0]?.url ?? null;

export function cardView(row: CardRow, menu: Menu, from = cityCentre(), online = row.online): BoutiqueCard {
  const card = rateCardOf(row, menu);
  const priced = Object.values(card.prices);
  return {
    id: row.id,
    name: row.name,
    tagline: row.tagline,
    address: row.address,
    area: row.area,
    city: row.city,
    tags: strings(row.tags),
    styles: Object.keys(card.prices),
    rating: row.rating,
    reviewsCount: row.reviewsCount,
    distanceKm: distanceKm(from, row),
    priceFrom: priced.length ? Math.min(...priced) : null,
    sameDayVisit: row.sameDayVisit,
    fastrack: row.fastrack,
    offer: row.offer,
    deliveryDays: { min: row.deliveryDaysMin, max: row.deliveryDaysMax },
    image: coverOf(row),
    online,
    ownerName: row.ownerName,
    ownerAvatar: row.ownerAvatar,
    since: row.since,
    ordersDone: row.ordersDone,
    onTimePct: row.onTimePct,
    rateCard: card,
  };
}

export const photoView = (p: CardRow['photos'][number]) => ({ id: p.id, url: p.url, caption: p.caption });

export function detailView(row: CardRow, menu: Menu, from = cityCentre()): BoutiqueDetail {
  return {
    ...cardView(row, menu, from),
    about: row.about,
    timings: { opensAt: row.opensAt, closesAt: row.closesAt, closedOn: strings(row.closedOn) },
    gallery: row.photos.map(photoView),
  };
}

/** "+919848012345" → "9848012345" */
const localPhone = (phone: string) => phone.replace(/^\+91/, '');

/** Free bookings and the security deposit, as the admin panel and the partner app show them. */
export function depositView(row: FullRow | Prisma.BoutiqueGetPayload<object>) {
  return {
    bookingsDone: row.bookingsDone,
    freeBookingsLeft: row.freeBookingsLeft,
    deposit: {
      amount: row.depositAmount,
      status: row.depositStatus as DepositStatus,
      paidOn: row.depositPaidOn?.toISOString() ?? null,
      method: row.depositMethod,
      note: row.depositNote,
    },
  };
}

/** Everything the admin panel shows about a boutique. */
export function adminView(row: FullRow, menu: Menu) {
  const { distanceKm: _distance, ...card } = cardView(row, menu);
  return {
    ...card,
    code: row.code,
    status: boutiqueStatus(row.partner.status),
    phone: localPhone(row.partner.phone),
    email: row.email,
    about: row.about,
    pincode: row.pincode,
    timings: { opensAt: row.opensAt, closesAt: row.closesAt, closedOn: strings(row.closedOn) },
    dressCommissionPct: row.dressCommissionPct,
    rejectReason: row.rejectReason,
    gallery: row.photos.map(photoView),
    ...depositView(row),
    walletBalance: row.walletBalance,
    bank: bankOf(row),
    joinedOn: row.createdAt.toISOString(),
    approvedAt: row.approvedAt?.toISOString() ?? null,
    lastLoginAt: row.partner.lastLoginAt?.toISOString() ?? null,
  };
}

/** What the partner app gets about its own boutique (pending ones too): the same as the admin sees. */
export const partnerView = adminView;

export async function findFull(where: Prisma.BoutiqueWhereUniqueInput) {
  const row = await prisma.boutique.findUnique({ where, include: fullInclude });
  if (!row) throw notFound(Messages.boutiqueNotFound);
  return row;
}

/* ─── New boutiques ──────────────────────────────────────────── */

/** "Sri Vani Boutique" → "sri-vani-boutique" (then -2, -3 when taken). */
export async function freeBoutiqueId(name: string) {
  const base = slugOf(name).slice(0, 36) || 'boutique';
  const rows = await prisma.boutique.findMany({ where: { id: { startsWith: base } }, select: { id: true } });
  const taken = new Set(rows.map(r => r.id));
  if (!taken.has(base)) return base;
  for (let n = 2; ; n++) if (!taken.has(`${base}-${n}`)) return `${base}-${n}`;
}

/** Partner ID "TLR2456" shown in the partner app. */
export async function newPartnerCode() {
  for (let i = 0; i < 20; i++) {
    const code = `TLR${randomInt(1000, 100000)}`;
    if (!(await prisma.boutique.findUnique({ where: { code }, select: { id: true } }))) return code;
  }
  return `TLR${Date.now().toString(36).toUpperCase().slice(-7)}`;
}

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** Two live or waiting boutiques can't share a name (customers would mix them up). */
export async function assertNameFree(name: string, exceptId?: string) {
  const rows = await prisma.boutique.findMany({ where: { name: { contains: name.trim() } }, select: { id: true, name: true } });
  if (rows.some(r => r.id !== exceptId && same(r.name, name))) {
    throw invalid({ name: Messages.boutiqueNameTaken(name.trim()) }, Messages.boutiqueNameTaken(name.trim()));
  }
}

/* ─── Approval, free bookings and deposit ────────────────────── */

/**
 * First approval: the boutique gets the platform's free bookings and deposit as they are today
 * (a later change of the setting doesn't take away what was promised). Approving again after a
 * block keeps what it had.
 */
export async function approvalTerms(row: { approvedAt: Date | null }) {
  if (row.approvedAt) return {};
  const s = await platformSettings();
  return {
    approvedAt: new Date(),
    freeBookingsLeft: s.freeBookings,
    depositAmount: s.securityDeposit,
    depositStatus: (s.securityDeposit > 0 && s.freeBookings === 0 ? 'due' : 'notDue') as DepositStatus,
    rejectReason: null,
  };
}

/** Changing the free bookings by hand moves an unpaid deposit between "not due" and "due". */
export function depositAfterFreeBookings(row: { depositAmount: number; depositStatus: DepositStatus; approvedAt: Date | null }, left: number): DepositStatus {
  if (!row.approvedAt || row.depositAmount <= 0) return row.depositStatus;
  if (row.depositStatus === 'notDue' && left === 0) return 'due';
  if (row.depositStatus === 'due' && left > 0) return 'notDue';
  return row.depositStatus;
}

/* ─── Prices ─────────────────────────────────────────────────── */

/**
 * Saves a rate card. `replace`: the partner app sends the whole card (anything missing is taken off).
 * Otherwise only the given prices and charges change (admin → Prices tab); a null price takes the item off.
 */
export async function saveRateCard(
  boutiqueId: string,
  input: { prices?: Record<string, number | null>; designCharges?: Record<string, Record<string, number>> },
  opts: { replace: boolean },
) {
  const menu = await liveMenu();
  const prices = input.prices ?? {};
  const charges = input.designCharges ?? {};
  if (Object.keys(prices).some(id => !menu.items.has(id))) throw invalid({ prices: Messages.priceUnknownItem }, Messages.priceUnknownItem);
  for (const [serviceId, levels] of Object.entries(charges)) {
    const extras = menu.extras.get(serviceId);
    if (!extras || Object.keys(levels).some(k => !extras.has(k))) throw invalid({ designCharges: Messages.priceUnknownLevel }, Messages.priceUnknownLevel);
  }

  await prisma.$transaction(async tx => {
    if (opts.replace) {
      await tx.boutiquePrice.deleteMany({ where: { boutiqueId } });
      await tx.boutiqueDesignCharge.deleteMany({ where: { boutiqueId } });
    }
    for (const [itemId, price] of Object.entries(prices)) {
      if (price === null || price <= 0) {
        await tx.boutiquePrice.deleteMany({ where: { boutiqueId, itemId } });
        continue;
      }
      await tx.boutiquePrice.upsert({ where: { boutiqueId_itemId: { boutiqueId, itemId } }, create: { boutiqueId, itemId, price }, update: { price } });
    }
    for (const [serviceId, levels] of Object.entries(charges)) {
      for (const [levelKey, amount] of Object.entries(levels)) {
        await tx.boutiqueDesignCharge.upsert({
          where: { boutiqueId_serviceId_levelKey: { boutiqueId, serviceId, levelKey } },
          create: { boutiqueId, serviceId, levelKey, amount },
          update: { amount },
        });
      }
    }
  });
}

/* ─── Gallery ────────────────────────────────────────────────── */

export async function assertRoomForPhoto(boutiqueId: string, max: number) {
  if ((await prisma.boutiquePhoto.count({ where: { boutiqueId } })) >= max) throw conflict(Messages.photoLimit(max), 'photo_limit');
}

export async function nextPhotoOrder(boutiqueId: string) {
  const last = await prisma.boutiquePhoto.findFirst({ where: { boutiqueId }, orderBy: { sortOrder: 'desc' }, select: { sortOrder: true } });
  return (last?.sortOrder ?? -1) + 1;
}
