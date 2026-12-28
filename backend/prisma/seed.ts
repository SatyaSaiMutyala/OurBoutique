/**
 * Sample data, matching what the admin panel and apps show today (shared/contract fixtures +
 * admin/src/data). Safe to run again: existing rows are kept, passwords are never overwritten.
 *
 *   npm run db:seed
 *
 * Production: settings and starting services (only if empty), and the first super admin (if there is none).
 */
import { env, isProduction } from '../src/config/env.js';
import { prisma } from '../src/db/prisma.js';
import type { AdminRole } from '../src/generated/prisma/enums.js';
import { hashPassword } from '../src/lib/crypto.js';
import { normalizeIndianPhone } from '../src/lib/phone.js';
import { APP_SETTINGS, DEFAULT_COUPONS, DEFAULT_SERVICES } from '../src/contract/index.js';
import { moveRewards } from '../src/services/rewards.js';
import { BOUTIQUE_SEEDS, seedRateCard } from './seed-boutiques.js';
import { seedDresses } from './seed-dresses.js';
import { AGENT_SEEDS, AREA_PINS, ORDER_CUSTOMERS, ORDER_SEEDS, orderRow, timeline } from './seed-orders.js';
import { creditDelivery, moveWallet, nextWithdrawalNumber } from '../src/modules/wallet/wallet.service.js';

const password = process.env.SEED_ADMIN_PASSWORD ?? '';
if (password.length < 10) {
  console.error('Set SEED_ADMIN_PASSWORD (at least 10 characters) in .env before seeding.');
  process.exit(1);
}

const admins: { name: string; email: string; role: AdminRole }[] = [
  { name: 'Admin', email: 'admin@mystyleboutique.in', role: 'superAdmin' },
  { name: 'Operations Manager', email: 'ops@mystyleboutique.in', role: 'manager' },
  { name: 'Support Desk', email: 'support@mystyleboutique.in', role: 'support' },
];

type SeedAddress = { label: 'Home' | 'Work' | 'Other'; flat?: string; line1: string; area: string; pincode: string };
const home = (line1: string, area: string, pincode: string): SeedAddress => ({ label: 'Home', line1, area, pincode });
/** A map pin per area (a little apart per address), so live trips can be tried locally. */
const pinFor = (area: string, i: number) => {
  const p = AREA_PINS[area];
  return p ? { latitude: p.latitude + i * 0.0007, longitude: p.longitude + i * 0.0005 } : {};
};

/** Same people as the admin panel and the apps (Priya is the sample customer on the website and app). */
const customers: { name: string; phone: string; email?: string; area: string; referralCode: string; addresses: SeedAddress[]; saved?: string[] }[] = [
  {
    name: 'Priya Sharma',
    phone: '9876543210',
    email: 'priya.sharma@example.com',
    area: 'Jubilee Hills',
    referralCode: 'PRIYA100',
    addresses: [
      { label: 'Home', flat: 'Flat 302', line1: 'Pearl Plaza, Road No. 36', area: 'Jubilee Hills', pincode: '500033' },
      { label: 'Work', line1: '4th Floor, Cyber Towers, HITEC City', area: 'Madhapur', pincode: '500081' },
    ],
    saved: ['sri-vani', 'manju-fashion-hub'],
  },
  { name: 'Sneha Reddy', phone: '9849012345', area: 'Gachibowli', referralCode: 'SNEHA100', addresses: [home('Villa 14, Aparna Hill Park', 'Gachibowli', '500032')] },
  { name: 'Anitha R', phone: '9701234567', area: 'Banjara Hills', referralCode: 'ANITHA100', addresses: [home('H.No 8-2-293, Road No. 12', 'Banjara Hills', '500034')] },
  { name: 'Kamala Rao', phone: '9912345678', area: 'Film Nagar', referralCode: 'KAMALA100', addresses: [home('Plot 22, Road No. 5', 'Film Nagar', '500096')] },
  { name: 'Divya K', phone: '9885012345', area: 'Jubilee Hills', referralCode: 'DIVYA100', addresses: [home('H.No 8-2-684, Road No. 45', 'Jubilee Hills', '500033')] },
  ...ORDER_CUSTOMERS.map(({ line1, pincode, ...c }) => ({ ...c, addresses: [home(line1, c.area, pincode)] })),
];

const phone = (p: string) => {
  const normalized = normalizeIndianPhone(p);
  if (!normalized) throw new Error(`Bad sample phone ${p}`);
  return normalized;
};

async function seedAdmins(list: typeof admins) {
  const passwordHash = await hashPassword(password);
  for (const a of list) {
    await prisma.adminUser.upsert({ where: { email: a.email }, create: { ...a, passwordHash }, update: {} });
  }
}

/** Platform settings (defaults from shared/contract) — never overwrites the admin's saved values. */
async function seedSettings() {
  await prisma.platformSetting.upsert({ where: { id: 'platform' }, create: { id: 'platform', ...APP_SETTINGS }, update: {} });
}

/**
 * The starting services, types and design levels (shared/contract DEFAULT_SERVICES). Only when there are
 * no services yet, so the admin's changes and deletions are kept on the next seed.
 */
async function seedServices() {
  if ((await prisma.service.count()) > 0) return false;
  for (const [sortOrder, s] of DEFAULT_SERVICES.entries()) {
    await prisma.service.create({
      data: {
        id: s.id,
        name: s.name,
        active: s.active,
        sortOrder,
        subServices: { create: s.subServices.map((sub, i) => ({ id: sub.id, name: sub.name, sortOrder: i })) },
        designLevels: { create: s.designLevels.map((l, i) => ({ key: l.id, name: l.name, description: l.description, kind: l.kind, sortOrder: i })) },
      },
    });
  }
  return true;
}

/** Each sample boutique with its owner's login, prices and gallery — only when it isn't there yet (her edits are kept). */
async function seedBoutiques() {
  const centre = { lat: env.CITY_CENTRE_LAT, lng: env.CITY_CENTRE_LNG };
  let added = 0;
  for (const b of BOUTIQUE_SEEDS) {
    const partner = await prisma.partnerAccount.upsert({
      where: { phone: phone(b.phone) },
      create: { phone: phone(b.phone), name: b.ownerName, status: b.approved ? 'active' : 'pending', createdAt: new Date(b.joined) },
      update: {},
      select: { id: true, boutique: { select: { id: true } } },
    });
    if (partner.boutique || (await prisma.boutique.findUnique({ where: { id: b.id }, select: { id: true } }))) continue;
    const card = seedRateCard(b.id);
    const joined = new Date(b.joined);
    const approvedAt = b.approved ? new Date(joined.getTime() + 2 * 86_400_000) : null;
    await prisma.boutique.create({
      data: {
        id: b.id,
        code: b.code,
        partnerId: partner.id,
        name: b.name,
        ownerName: b.ownerName,
        email: b.email ?? null,
        tagline: b.tagline,
        address: b.address,
        area: b.area,
        pincode: b.pincode,
        // Due north of the city centre, so the apps show the same distances as the designs.
        latitude: Math.round((centre.lat + b.km / 111.2) * 1e6) / 1e6,
        longitude: centre.lng,
        since: b.since,
        closedOn: [],
        tags: b.tags,
        image: b.image,
        ownerAvatar: b.ownerAvatar ?? null,
        fastrack: b.fastrack,
        sameDayVisit: b.sameDayVisit,
        online: b.online,
        deliveryDaysMin: b.days[0],
        deliveryDaysMax: b.days[1],
        offer: b.offer ?? null,
        rating: b.rating,
        reviewsCount: b.reviewsCount,
        ordersDone: b.ordersDone,
        onTimePct: b.onTimePct ?? null,
        dressCommissionPct: b.dressCommissionPct ?? null,
        // Live boutiques used their free bookings long ago; sign-ups get theirs when approved.
        bookingsDone: b.approved ? b.ordersDone : 0,
        freeBookingsLeft: 0,
        depositAmount: b.approved ? APP_SETTINGS.securityDeposit : 0,
        depositStatus: b.deposit?.status ?? 'notDue',
        depositMethod: b.deposit?.method ?? null,
        depositPaidOn: b.deposit?.paidOn ? new Date(b.deposit.paidOn) : null,
        approvedAt,
        createdAt: joined,
        prices: { create: Object.entries(card.prices).map(([itemId, price]) => ({ itemId, price })) },
        designCharges: {
          create: Object.entries(card.designCharges).flatMap(([serviceId, levels]) =>
            Object.entries(levels).map(([levelKey, amount]) => ({ serviceId, levelKey, amount })),
          ),
        },
        photos: { create: b.gallery.map(([key, caption], sortOrder) => ({ url: `asset:${key}`, caption, sortOrder })) },
      },
    });
    added++;
  }
  return added;
}

async function seedAgentsAndOrders() {
  for (const { id, phone: p, ...a } of AGENT_SEEDS) {
    await prisma.deliveryAgent.upsert({ where: { id }, create: { id, phone: phone(p), ...a }, update: {} });
  }
  let added = 0;
  for (const o of ORDER_SEEDS) {
    if (await prisma.order.findUnique({ where: { id: o.id }, select: { id: true } })) continue;
    const customer = await prisma.customer.findUnique({ where: { phone: phone(o.phone) }, select: { id: true } });
    const boutique = await prisma.boutique.findUnique({ where: { id: o.boutiqueId }, select: { id: true } });
    if (!customer || !boutique) continue;
    const { data, items } = orderRow(o, customer.id);
    await prisma.order.create({ data: { ...data, items: { createMany: { data: items } }, events: { createMany: { data: timeline(o) } } } });
    added++;
  }
  await seedPayments();
  await seedWallets();
  return added;
}

/** Same bank accounts as the admin panel's sample boutiques. */
const SEED_BANKS: Record<string, { name: string; account: string; ifsc: string }> = {
  'sri-vani': { name: 'HDFC Bank', account: '50100234564417', ifsc: 'HDFC0001234' },
  'ritu-designer-studio': { name: 'ICICI Bank', account: '002301567812', ifsc: 'ICIC0000023' },
  'manju-fashion-hub': { name: 'State Bank of India', account: '30987654321', ifsc: 'SBIN0011223' },
  'trendy-stitches': { name: 'Axis Bank', account: '917020045671234', ifsc: 'UTIB0000456' },
  'elegant-trends': { name: 'Kotak Mahindra Bank', account: '4512367890', ifsc: 'KKBK0007581' },
  'lakshmi-tailors': { name: 'Bank of Baroda', account: '78900100023456', ifsc: 'BARB0YOUSUF' },
};
/** What each sample boutique had in its wallet before the sample orders (the partner app's design). */
const OPENING_BALANCE: Record<string, number> = { 'sri-vani': 11840, 'ritu-designer-studio': 8650, 'manju-fashion-hub': 5400, 'trendy-stitches': 3120, 'elegant-trends': 2760, 'lakshmi-tailors': 4980 };
const OPENING_NOTE = 'Opening balance (sample data)';

/**
 * Sample wallets: the bank accounts, an opening balance, the earnings of the delivered sample orders
 * and two withdrawals (one paid, one to pay). Each part is added only once.
 */
async function seedWallets() {
  for (const [id, bank] of Object.entries(SEED_BANKS)) {
    const b = await prisma.boutique.findUnique({ where: { id }, select: { ownerName: true, bankAccount: true } });
    if (b && !b.bankAccount) await prisma.boutique.update({ where: { id }, data: { bankHolder: b.ownerName, bankName: bank.name, bankAccount: bank.account, bankIfsc: bank.ifsc } });
  }
  for (const [id, amount] of Object.entries(OPENING_BALANCE)) {
    const b = await prisma.boutique.findUnique({ where: { id }, select: { approvedAt: true, walletEntries: { where: { note: OPENING_NOTE }, select: { id: true } } } });
    if (!b?.approvedAt || b.walletEntries.length) continue;
    await prisma.$transaction(tx => moveWallet(tx, id, 'adjustment', amount, { note: OPENING_NOTE, at: new Date('2026-11-01T10:00:00+05:30') }));
  }
  const delivered = await prisma.order.findMany({ where: { status: 'delivered', walletEntry: null }, select: { id: true, boutiqueId: true, partnerEarning: true, balance: true, balanceMethod: true, deliveredAt: true } });
  for (const o of delivered) await prisma.$transaction(tx => creditDelivery(tx, o, o.deliveredAt ?? undefined));

  const samples = [
    { boutiqueId: 'manju-fashion-hub', amount: 3000, status: 'paid' as const, reference: 'UTR4417880021', on: '2026-12-21T11:00:00+05:30' },
    { boutiqueId: 'sri-vani', amount: 2500, status: 'requested' as const, reference: null, on: '2026-12-24T18:30:00+05:30' },
  ];
  for (const w of samples) {
    const b = await prisma.boutique.findUnique({ where: { id: w.boutiqueId }, select: { walletBalance: true, bankHolder: true, bankName: true, bankAccount: true, bankIfsc: true, _count: { select: { withdrawals: true } } } });
    if (!b || b._count.withdrawals || !b.bankAccount || b.walletBalance < w.amount) continue;
    const at = new Date(w.on);
    await prisma.$transaction(async tx => {
      const number = await nextWithdrawalNumber(tx);
      const id = `WD${number}`;
      await tx.withdrawal.create({
        data: { id, number, boutiqueId: w.boutiqueId, amount: w.amount, status: w.status, bankHolder: b.bankHolder!, bankName: b.bankName!, bankAccount: b.bankAccount!, bankIfsc: b.bankIfsc!, reference: w.reference, requestedAt: at, settledAt: w.status === 'paid' ? new Date(at.getTime() + 6 * 3_600_000) : null },
      });
      await moveWallet(tx, w.boutiqueId, 'withdrawal', -w.amount, { withdrawalId: id, at });
    });
  }
}

/**
 * Payment records for the sample orders already paid (test payments: no money moved). Only what's
 * missing is added, so a database seeded before Phase 5 gets them too.
 */
async function seedPayments() {
  const orders = await prisma.order.findMany({
    where: { id: { in: ORDER_SEEDS.map(o => o.id) } },
    select: { id: true, advance: true, advancePaidAt: true, advanceMethod: true, balance: true, balanceMethod: true, balancePaidAt: true, payments: { where: { status: 'paid' }, select: { part: true } } },
  });
  for (const o of orders) {
    const has = new Set(o.payments.map(p => p.part));
    const add = (part: 'advance' | 'balance', amount: number, paidAt: Date, method: string, cash: boolean) => {
      const ref = `seed${o.id.toLowerCase()}${part === 'advance' ? 'a' : 'b'}`;
      return prisma.payment.create({
        data: {
          orderId: o.id,
          part,
          amount,
          gateway: cash ? 'cash' : 'test',
          status: 'paid',
          method,
          paidAt,
          createdAt: paidAt,
          ...(cash ? {} : { gatewayOrderId: `order_test_${ref}`, gatewayPaymentId: `pay_test_${ref}` }),
        },
      });
    };
    if (o.advancePaidAt && o.advance > 0 && !has.has('advance')) await add('advance', o.advance, o.advancePaidAt, o.advanceMethod ?? 'UPI', false);
    if (o.balancePaidAt && o.balanceMethod && o.balance > 0 && !has.has('balance')) await add('balance', o.balance, o.balancePaidAt, o.balanceMethod === 'cash' ? 'Cash' : 'UPI', o.balanceMethod === 'cash');
  }
}

/** Sample coupons (one switched off, past its date) and Priya's scratched cards. Kept as the admin changes them. */
async function seedOffers() {
  const coupons = await prisma.coupon.createMany({
    data: [
      ...DEFAULT_COUPONS.map((c, i) => ({ ...c, description: c.description, createdAt: new Date(Date.UTC(2026, 0, 1, 0, i)) })),
      { code: 'DIWALI200', title: '₹200 off', description: 'Diwali offer', flat: 200, minOrder: 1500, validTill: '2026-11-15', active: false, createdAt: new Date(Date.UTC(2026, 0, 1, 1)) },
    ],
    skipDuplicates: true,
  });
  const priya = await prisma.customer.findUnique({ where: { phone: phone('9876543210') }, select: { id: true } });
  let cards = 0;
  if (priya) {
    for (const [orderId, amount] of [['MB0987', 100], ['MB0921', 25]] as const) {
      if (!(await prisma.order.findUnique({ where: { id: orderId }, select: { id: true } }))) continue;
      if (await prisma.scratchCard.findUnique({ where: { orderId }, select: { id: true } })) continue;
      await prisma.$transaction(async tx => {
        await tx.scratchCard.create({ data: { customerId: priya.id, orderId, amount, scratchedAt: new Date() } });
        await moveRewards(tx, priya.id, 'scratch', amount, { orderId, note: 'Scratch card' });
      });
      cards++;
    }
  }
  return { coupons: coupons.count, cards };
}

async function main() {
  await seedSettings();
  const services = await seedServices();
  if (isProduction) {
    if ((await prisma.adminUser.count()) === 0) await seedAdmins(admins.slice(0, 1));
    console.info(`Production seed: settings, ${services ? 'starting services added' : 'services kept'}, first super admin checked.`);
    return;
  }

  await seedAdmins(admins);
  const boutiquesAdded = await seedBoutiques();
  for (const { addresses, saved = [], ...c } of customers) {
    const city = 'Hyderabad';
    await prisma.customer.upsert({
      where: { phone: phone(c.phone) },
      // Addresses and saved boutiques only for a new customer, so her own changes are kept.
      create: {
        ...c,
        city,
        phone: phone(c.phone),
        addresses: { create: addresses.map((a, i) => ({ ...a, ...pinFor(a.area, i), city, isDefault: i === 0, createdAt: new Date(Date.UTC(2026, 0, 1, 0, i)) })) },
        savedBoutiques: { create: saved.map((boutiqueId, i) => ({ boutiqueId, createdAt: new Date(Date.UTC(2026, 0, 1, 0, saved.length - i)) })) },
      },
      update: {},
    });
  }
  // The Phase 3 migration emptied hearts saved before boutiques existed: give the sample ones back once.
  if (boutiquesAdded) {
    for (const c of customers) {
      const saved = c.saved ?? [];
      const row = await prisma.customer.findUnique({ where: { phone: phone(c.phone) }, select: { id: true, _count: { select: { savedBoutiques: true } } } });
      if (!row || row._count.savedBoutiques || !saved.length) continue;
      await prisma.savedBoutique.createMany({
        data: saved.map((boutiqueId, i) => ({ customerId: row.id, boutiqueId, createdAt: new Date(Date.UTC(2026, 0, 1, 0, saved.length - i)) })),
        skipDuplicates: true,
      });
    }
  }
  const ordersAdded = await seedAgentsAndOrders();
  const dressesAdded = await seedDresses();
  const offers = await seedOffers();
  console.info(`Seeded the sample dresses and dress orders (${dressesAdded} new).`);
  console.info(`Seeded the sample coupons (${offers.coupons} new) and scratch cards (${offers.cards} new).`);
  console.info(
    `Seeded ${AGENT_SEEDS.length} delivery partners and ${ORDER_SEEDS.length} sample orders (${ordersAdded} new).`,
  );
  console.info(
    `Seeded settings, ${services ? `${DEFAULT_SERVICES.length} services` : 'services kept as they are'}, ${admins.length} admins (password from SEED_ADMIN_PASSWORD), ${customers.length} customers, ${BOUTIQUE_SEEDS.length} boutiques (${boutiquesAdded} new). Test OTP: ${env.TEST_OTP}.`,
  );
}

main()
  .catch(err => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
