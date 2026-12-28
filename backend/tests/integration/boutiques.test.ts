import { hasTestDb } from '../helpers/env.js';
import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import sharp from 'sharp';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { DEFAULT_SERVICES, RATE_CARDS } from '../../src/contract/index.js';
import { prisma } from '../../src/db/prisma.js';
import { hashPassword } from '../../src/lib/crypto.js';
import { saveSettings } from '../../src/services/settings.js';
import { clearTables, migrateTestDatabase } from '../helpers/db.js';

/** Phase 3 against a real MySQL database: boutiques for customers, the partner's own boutique, admin → Boutiques. */
const app = createApp();
const skip = hasTestDb ? false : 'set TEST_DATABASE_URL in .env to run the database tests';

async function seedServices() {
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
}

async function adminToken(role: 'superAdmin' | 'manager' | 'support' = 'superAdmin') {
  const email = `${role.toLowerCase()}@example.com`;
  await prisma.adminUser.create({ data: { name: `Test ${role}`, email, role, passwordHash: await hashPassword('Secret@1234') } });
  const res = await request(app).post('/api/auth/admin/login').send({ email, password: 'Secret@1234' }).expect(200);
  return `Bearer ${res.body.data.accessToken}`;
}

async function partnerLogin(phone: string) {
  await request(app).post('/api/auth/otp/request').send({ phone, app: 'partner' }).expect(200);
  const res = await request(app).post('/api/auth/otp/verify').send({ phone, app: 'partner', code: '1234' }).expect(200);
  return { token: `Bearer ${res.body.data.accessToken}`, id: res.body.data.account.id as string };
}

async function customerLogin(phone = '9876543210') {
  await request(app).post('/api/auth/otp/request').send({ phone, app: 'customer' }).expect(200);
  const res = await request(app).post('/api/auth/otp/verify').send({ phone, app: 'customer', code: '1234' }).expect(200);
  return `Bearer ${res.body.data.accessToken}`;
}

type Sample = {
  id: string;
  name: string;
  phone: string;
  status?: 'active' | 'pending' | 'blocked';
  km: number;
  rating?: number;
  fastrack?: boolean;
  sameDayVisit?: boolean;
  offer?: string;
  online?: boolean;
  prices?: Record<string, number>;
};

/** A boutique straight into the database, `km` north of the city centre. */
async function addBoutique(s: Sample) {
  const partner = await prisma.partnerAccount.create({ data: { phone: `+91${s.phone}`, name: `${s.name} owner`, status: s.status ?? 'active' } });
  const card = RATE_CARDS['sri-vani']!;
  await prisma.boutique.create({
    data: {
      id: s.id,
      code: `TLR${s.phone.slice(-4)}`,
      partnerId: partner.id,
      name: s.name,
      ownerName: `${s.name} owner`,
      address: `Road ${s.km}, Jubilee Hills`,
      area: 'Jubilee Hills',
      latitude: 17.4326 + s.km / 111.2,
      longitude: 78.4071,
      tags: ['Maggam'],
      closedOn: [],
      rating: s.rating ?? 4.5,
      fastrack: s.fastrack ?? false,
      sameDayVisit: s.sameDayVisit ?? true,
      offer: s.offer ?? null,
      online: s.online ?? true,
      approvedAt: s.status === 'pending' ? null : new Date('2025-06-01'),
      prices: { create: Object.entries(s.prices ?? card.prices).map(([itemId, price]) => ({ itemId, price })) },
      designCharges: { create: [{ serviceId: 'blouse', levelKey: 'medium', amount: 200 }, { serviceId: 'blouse', levelKey: 'heavy', amount: 400 }] },
      photos: { create: [{ url: 'asset:gallery/shopInside', caption: 'Inside the boutique', sortOrder: 0 }] },
    },
  });
  return partner;
}

const tinyPng = () => sharp({ create: { width: 40, height: 30, channels: 3, background: '#C2187E' } }).png().toBuffer();

describe('Phase 3 with MySQL', { skip }, () => {
  before(() => migrateTestDatabase());
  beforeEach(async () => {
    await clearTables();
    await seedServices();
  });
  after(() => prisma.$disconnect());

  describe('customers browse boutiques', () => {
    beforeEach(async () => {
      await addBoutique({ id: 'sri-vani', name: 'Sri Vani Boutique', phone: '9848012345', km: 1.2, rating: 4.8, fastrack: true, offer: '₹100 off' });
      await addBoutique({ id: 'trendy-stitches', name: 'Trendy Stitches', phone: '9848098765', km: 2.5, rating: 4.5, online: false, prices: { blouse: 600, gown: 1700 } });
      await addBoutique({ id: 'elegant-trends', name: 'Elegant Trends', phone: '9848077788', km: 3.0, rating: 4.4, sameDayVisit: false, prices: { lehenga: 2000 } });
      await addBoutique({ id: 'swarna-designers', name: 'Swarna Designers', phone: '9700112233', km: 0.5, status: 'pending' });
    });

    it('lists approved boutiques only, online and nearest first, with prices from their rate card', async () => {
      const res = await request(app).get('/api/boutiques').expect(200);
      assert.deepEqual(res.body.data.map((b: { id: string }) => b.id), ['sri-vani', 'elegant-trends', 'trendy-stitches']);
      assert.deepEqual(res.body.meta, { page: 1, limit: 15, total: 3, totalPages: 1 });
      const sriVani = res.body.data[0];
      assert.equal(sriVani.distanceKm, 1.2);
      assert.equal(sriVani.priceFrom, 700);
      assert.equal(sriVani.image, 'asset:gallery/shopInside', 'the first gallery photo stands in for a missing cover');
      assert.deepEqual(sriVani.deliveryDays, { min: 3, max: 4 });
      assert.ok(sriVani.styles.includes('anarkali'));
      assert.equal(res.body.data[2].priceFrom, 600);
    });

    it('filters, searches, sorts and pages', async () => {
      const ids = (res: request.Response) => res.body.data.map((b: { id: string }) => b.id);
      assert.deepEqual(ids(await request(app).get('/api/boutiques?styles=lehenga')), ['sri-vani', 'elegant-trends']);
      assert.deepEqual(ids(await request(app).get('/api/boutiques?fastrack=true')), ['sri-vani']);
      assert.deepEqual(ids(await request(app).get('/api/boutiques?offers=true')), ['sri-vani']);
      assert.deepEqual(ids(await request(app).get('/api/boutiques?visitToday=true')), ['sri-vani', 'trendy-stitches']);
      assert.deepEqual(ids(await request(app).get('/api/boutiques?topRated=true')), ['sri-vani', 'trendy-stitches']);
      assert.deepEqual(ids(await request(app).get('/api/boutiques?search=trendy')), ['trendy-stitches']);
      assert.deepEqual(ids(await request(app).get('/api/boutiques?search=gown')), ['sri-vani', 'trendy-stitches']);
      assert.deepEqual(ids(await request(app).get('/api/boutiques?sort=top')), ['sri-vani', 'trendy-stitches', 'elegant-trends']);
      assert.deepEqual(ids(await request(app).get('/api/boutiques?sort=nearest')), ['sri-vani', 'trendy-stitches', 'elegant-trends']);
      assert.deepEqual(ids(await request(app).get('/api/boutiques?ids=elegant-trends,swarna-designers')), ['elegant-trends']);
      const second = await request(app).get('/api/boutiques?limit=2&page=2').expect(200);
      assert.deepEqual(ids(second), ['trendy-stitches']);
      assert.equal(second.body.meta.totalPages, 2);
      const far = await request(app).get('/api/boutiques?lat=17.3&lng=78.2').expect(200);
      assert.equal(far.body.meta.total, 0, 'outside the service radius');
      const bad = await request(app).get('/api/boutiques?sort=cheapest');
      assert.equal(bad.status, 422);
    });

    it('shows a boutique page with its services, design charges and gallery; waiting ones are not found', async () => {
      const res = await request(app).get('/api/boutiques/sri-vani').expect(200);
      assert.equal(res.body.data.name, 'Sri Vani Boutique');
      assert.equal(res.body.data.rateCard.prices.blouse, 700);
      assert.deepEqual(res.body.data.rateCard.designCharges.blouse, { medium: 200, heavy: 400 });
      assert.deepEqual(res.body.data.gallery, [{ id: res.body.data.gallery[0].id, url: 'asset:gallery/shopInside', caption: 'Inside the boutique' }]);
      assert.deepEqual(res.body.data.timings, { opensAt: '10:00 AM', closesAt: '8:00 PM', closedOn: [] });

      const pending = await request(app).get('/api/boutiques/swarna-designers');
      assert.equal(pending.status, 404);
      assert.equal(pending.body.message, 'We couldn’t find this boutique. It may not be live right now.');
    });

    it('a service the admin hides drops out of every rate card', async () => {
      await prisma.service.update({ where: { id: 'gown' }, data: { active: false } });
      const res = await request(app).get('/api/boutiques/trendy-stitches').expect(200);
      assert.deepEqual(res.body.data.rateCard.prices, { blouse: 600 });
      const list = await request(app).get('/api/boutiques?styles=gown').expect(200);
      assert.equal(list.body.meta.total, 0);
    });

    it('customers can heart live boutiques only; a blocked one drops out of saved', async () => {
      const token = await customerLogin();
      await request(app).put('/api/me/saved-boutiques/sri-vani').set('authorization', token).expect(200);
      const pending = await request(app).put('/api/me/saved-boutiques/swarna-designers').set('authorization', token);
      assert.equal(pending.status, 404);
      const unknown = await request(app).put('/api/me/saved-boutiques/no-such-shop').set('authorization', token);
      assert.equal(unknown.status, 404);

      const admin = await adminToken();
      await request(app).post('/api/admin/boutiques/sri-vani/block').set('authorization', admin).expect(200);
      const saved = await request(app).get('/api/me/saved-boutiques').set('authorization', token).expect(200);
      assert.deepEqual(saved.body.data, []);
      await request(app).post('/api/admin/boutiques/sri-vani/unblock').set('authorization', admin).expect(200);
      const back = await request(app).get('/api/me/saved-boutiques').set('authorization', token).expect(200);
      assert.deepEqual(back.body.data, ['sri-vani']);
    });
  });

  describe('partner sign-up and own boutique', () => {
    const signup = {
      name: 'Navya Stitch Studio',
      ownerName: 'Navya Reddy',
      address: 'KPHB Colony, Phase 3',
      area: 'Kukatpally',
      city: 'Hyderabad',
      pincode: '500072',
      since: 2021,
      tags: ['Kurtis', 'kurtis', 'Everyday'],
    };

    it('a new number signs up and waits for approval; it fills in prices and gallery meanwhile', async () => {
      const { token } = await partnerLogin('9666778899');
      const first = await request(app).get('/api/partner/boutique').set('authorization', token).expect(200);
      assert.deepEqual(first.body.data, { status: 'pending', boutique: null });

      const res = await request(app).post('/api/partner/boutique').set('authorization', token).send(signup);
      assert.equal(res.status, 201);
      assert.equal(res.body.message, 'Navya Stitch Studio sent for approval. We’ll let you know once it’s live.');
      assert.equal(res.body.data.id, 'navya-stitch-studio');
      assert.equal(res.body.data.status, 'pending');
      assert.match(res.body.data.code, /^TLR\d{4,5}$/);
      assert.deepEqual(res.body.data.tags, ['Kurtis', 'Everyday'], 'the same speciality twice is kept once');
      assert.equal(res.body.data.phone, '9666778899');

      const again = await request(app).post('/api/partner/boutique').set('authorization', token).send(signup);
      assert.equal(again.status, 400);

      const online = await request(app).patch('/api/partner/boutique').set('authorization', token).send({ online: true });
      assert.equal(online.status, 400);
      assert.equal(online.body.message, 'You can go online once your boutique is approved.');

      const timings = await request(app).patch('/api/partner/boutique').set('authorization', token).send({ opensAt: '9:30 AM', closesAt: '7 PM' });
      assert.equal(timings.status, 422);
      assert.equal(timings.body.fields.closesAt, 'Use a time like 10:00 AM.');
      const days = await request(app).patch('/api/partner/boutique').set('authorization', token).send({ deliveryDaysMin: 6, deliveryDaysMax: 3 });
      assert.equal(days.body.fields.deliveryDaysMax, 'The shortest delivery time must not be more than the longest.');
      const saved = await request(app).patch('/api/partner/boutique').set('authorization', token).send({ opensAt: '9:30 AM', closedOn: ['Sun', 'Sun'], tagline: 'Kurtis & everyday wear' });
      assert.equal(saved.status, 200);
      assert.equal(saved.body.message, 'Your boutique details are saved.');
      assert.deepEqual(saved.body.data.timings, { opensAt: '9:30 AM', closesAt: '8:00 PM', closedOn: ['Sun'] });

      // Prices: the whole card.
      const unknown = await request(app).put('/api/partner/prices').set('authorization', token).send({ prices: { 'no-such-item': 500 }, designCharges: {} });
      assert.equal(unknown.status, 422);
      const notExtra = await request(app).put('/api/partner/prices').set('authorization', token).send({ prices: {}, designCharges: { blouse: { basic: 100 } } });
      assert.equal(notExtra.status, 422);
      const negative = await request(app).put('/api/partner/prices').set('authorization', token).send({ prices: { blouse: -1 }, designCharges: {} });
      assert.equal(negative.body.fields['prices.blouse'], 'Prices can’t be negative.');
      const card = await request(app).put('/api/partner/prices').set('authorization', token).send({ prices: { blouse: 650, anarkali: 1500, gown: 0 }, designCharges: { blouse: { medium: 150, heavy: 350 } } });
      assert.equal(card.status, 200);
      assert.equal(card.body.message, 'Prices saved · customers see them now.');
      assert.deepEqual(card.body.data, { prices: { blouse: 650, anarkali: 1500 }, designCharges: { blouse: { medium: 150, heavy: 350 } } });
      const replaced = await request(app).put('/api/partner/prices').set('authorization', token).send({ prices: { blouse: 700 }, designCharges: {} }).expect(200);
      assert.deepEqual(replaced.body.data, { prices: { blouse: 700 }, designCharges: {} }, 'what is left out is no longer offered');

      // Gallery.
      const photo = await request(app).post('/api/partner/photos').set('authorization', token).field('caption', 'Our work area').attach('file', await tinyPng(), { filename: 'shop.png', contentType: 'image/png' });
      assert.equal(photo.status, 201);
      assert.equal(photo.body.message, 'Photo added to your gallery.');
      assert.match(photo.body.data.url, /\/uploads\/boutique-gallery\/.+\.webp$/);
      const second = await request(app).post('/api/partner/photos').set('authorization', token).attach('file', await tinyPng(), { filename: 'b.png', contentType: 'image/png' }).expect(201);
      const ordered = await request(app).put('/api/partner/photos/order').set('authorization', token).send({ ids: [second.body.data.id] }).expect(200);
      assert.deepEqual(ordered.body.data.map((p: { id: string }) => p.id), [second.body.data.id, photo.body.data.id]);
      await request(app).patch(`/api/partner/photos/${second.body.data.id}`).set('authorization', token).send({ caption: 'Front' }).expect(200);
      const removed = await request(app).delete(`/api/partner/photos/${photo.body.data.id}`).set('authorization', token).expect(200);
      assert.equal(removed.body.message, 'Photo removed from the gallery.');
      assert.equal(await prisma.upload.count(), 1, 'the file went with the photo');
      const list = await request(app).get('/api/partner/photos').set('authorization', token).expect(200);
      assert.deepEqual(list.body.data.map((p: { caption: string }) => p.caption), ['Front']);

      // Still hidden from customers until approved.
      assert.equal((await request(app).get('/api/boutiques/navya-stitch-studio')).status, 404);
    });

    it('a boutique name already taken is refused on the field', async () => {
      await addBoutique({ id: 'sri-vani', name: 'Sri Vani Boutique', phone: '9848012345', km: 1 });
      const { token } = await partnerLogin('9666778899');
      const res = await request(app).post('/api/partner/boutique').set('authorization', token).send({ ...signup, name: 'sri vani boutique' });
      assert.equal(res.status, 422);
      assert.equal(res.body.fields.name, 'A boutique called sri vani boutique already exists. Please use a different name.');
    });

    it('with self sign-up off a new number cannot start', async () => {
      await saveSettings({ vendorSelfSignup: false });
      const res = await request(app).post('/api/auth/otp/request').send({ phone: '9666778899', app: 'partner' });
      assert.equal(res.status, 403);
      assert.equal(res.body.code, 'partner_not_registered');
    });
  });

  describe('admin → Boutiques', () => {
    it('approves a sign-up: it gets today’s free bookings and deposit, goes live, and the partner sees it', async () => {
      await addBoutique({ id: 'sri-vani', name: 'Sri Vani Boutique', phone: '9848012345', km: 1 });
      await addBoutique({ id: 'swarna-designers', name: 'Swarna Designers', phone: '9700112233', km: 2, status: 'pending' });
      const admin = await adminToken();

      const list = await request(app).get('/api/admin/boutiques').set('authorization', admin).expect(200);
      assert.deepEqual(list.body.data.map((b: { id: string }) => b.id), ['swarna-designers', 'sri-vani'], 'waiting ones first');
      const pending = await request(app).get('/api/admin/boutiques?status=pending').set('authorization', admin).expect(200);
      assert.equal(pending.body.meta.total, 1);
      const byPhone = await request(app).get('/api/admin/boutiques?search=97001 12233').set('authorization', admin).expect(200);
      assert.deepEqual(byPhone.body.data.map((b: { id: string }) => b.id), ['swarna-designers']);
      const badge = await request(app).get('/api/admin/boutiques/pending-count').set('authorization', admin).expect(200);
      assert.equal(badge.body.data.pending, 1);

      const res = await request(app).post('/api/admin/boutiques/swarna-designers/approve').set('authorization', admin).expect(200);
      assert.equal(res.body.message, 'Swarna Designers approved · customers can book them now.');
      assert.equal(res.body.data.status, 'approved');
      assert.equal(res.body.data.freeBookingsLeft, 3);
      assert.equal(res.body.data.bookingsDone, 0);
      assert.deepEqual(res.body.data.deposit, { amount: 2000, status: 'notDue', paidOn: null, method: null, note: null });
      assert.equal(res.body.data.online, true);
      await request(app).get('/api/boutiques/swarna-designers').expect(200);

      const twice = await request(app).post('/api/admin/boutiques/swarna-designers/approve').set('authorization', admin);
      assert.equal(twice.status, 409);
      assert.equal(twice.body.message, 'Swarna Designers is already approved.');

      // A later change of the setting doesn't take away what was promised.
      await saveSettings({ freeBookings: 1, securityDeposit: 5000 });
      const kept = await request(app).get('/api/admin/boutiques/swarna-designers').set('authorization', admin).expect(200);
      assert.equal(kept.body.data.freeBookingsLeft, 3);
      assert.equal(kept.body.data.deposit.amount, 2000);

      const { token } = await partnerLogin('9700112233');
      const mine = await request(app).get('/api/partner/boutique').set('authorization', token).expect(200);
      assert.equal(mine.body.data.status, 'approved');
      const live = await request(app).patch('/api/partner/boutique').set('authorization', token).send({ online: false }).expect(200);
      assert.equal(live.body.message, 'You’re offline · customers can’t book you until you switch back on.');

      const log = await prisma.activityLog.findMany({ where: { entityId: 'swarna-designers' }, select: { summary: true } });
      assert.ok(log.some(l => l.summary === 'Approved Swarna Designers'));
    });

    it('free bookings and the security deposit: due when none are left, then paid, refunded; filters by deposit', async () => {
      await saveSettings({ freeBookings: 0 });
      await addBoutique({ id: 'swarna-designers', name: 'Swarna Designers', phone: '9700112233', km: 2, status: 'pending' });
      const admin = await adminToken();
      const approved = await request(app).post('/api/admin/boutiques/swarna-designers/approve').set('authorization', admin).expect(200);
      assert.equal(approved.body.data.deposit.status, 'due', 'no free bookings: the deposit is due at once');

      const more = await request(app).patch('/api/admin/boutiques/swarna-designers').set('authorization', admin).send({ freeBookingsLeft: 2 }).expect(200);
      assert.equal(more.body.message, 'Swarna Designers has 2 free bookings left.');
      assert.equal(more.body.data.deposit.status, 'notDue');
      const none = await request(app).patch('/api/admin/boutiques/swarna-designers').set('authorization', admin).send({ freeBookingsLeft: 0 }).expect(200);
      assert.equal(none.body.data.deposit.status, 'due');

      const due = await request(app).get('/api/admin/boutiques?deposit=due').set('authorization', admin).expect(200);
      assert.equal(due.body.meta.total, 1);

      const noMethod = await request(app).post('/api/admin/boutiques/swarna-designers/deposit').set('authorization', admin).send({ action: 'paid' });
      assert.equal(noMethod.status, 422);
      assert.equal(noMethod.body.fields.method, 'Please choose how the deposit was paid.');
      const paid = await request(app).post('/api/admin/boutiques/swarna-designers/deposit').set('authorization', admin).send({ action: 'paid', method: 'upi', note: 'UPI ref 4521' }).expect(200);
      assert.equal(paid.body.message, 'Security deposit marked paid for Swarna Designers.');
      assert.equal(paid.body.data.deposit.status, 'paid');
      assert.equal(paid.body.data.deposit.method, 'upi');
      assert.ok(paid.body.data.deposit.paidOn);

      const waive = await request(app).post('/api/admin/boutiques/swarna-designers/deposit').set('authorization', admin).send({ action: 'waived' });
      assert.equal(waive.status, 409);
      const refund = await request(app).post('/api/admin/boutiques/swarna-designers/deposit').set('authorization', admin).send({ action: 'refunded' }).expect(200);
      assert.equal(refund.body.data.deposit.status, 'refunded');
      const again = await request(app).post('/api/admin/boutiques/swarna-designers/deposit').set('authorization', admin).send({ action: 'refunded' });
      assert.equal(again.status, 409);
      assert.equal(again.body.message, 'Only a paid deposit can be refunded.');
    });

    it('rejects with a reason: the owner is signed out and sees why; blocking ends sessions too', async () => {
      await addBoutique({ id: 'swarna-designers', name: 'Swarna Designers', phone: '9700112233', km: 2, status: 'pending' });
      await addBoutique({ id: 'sri-vani', name: 'Sri Vani Boutique', phone: '9848012345', km: 1 });
      const admin = await adminToken();
      const { token } = await partnerLogin('9700112233');

      const noReason = await request(app).post('/api/admin/boutiques/swarna-designers/reject').set('authorization', admin).send({ reason: '' });
      assert.equal(noReason.status, 422);
      const res = await request(app).post('/api/admin/boutiques/swarna-designers/reject').set('authorization', admin).send({ reason: 'Shop photos are blurry.' }).expect(200);
      assert.equal(res.body.data.status, 'rejected');
      assert.equal(res.body.data.rejectReason, 'Shop photos are blurry.');
      assert.equal((await request(app).get('/api/partner/boutique').set('authorization', token)).status, 403);
      const otp = await request(app).post('/api/auth/otp/request').send({ phone: '9700112233', app: 'partner' });
      assert.equal(otp.body.message, 'Your boutique wasn’t approved: Shop photos are blurry. Please contact the My Style Boutique team.');

      const cantReject = await request(app).post('/api/admin/boutiques/sri-vani/reject').set('authorization', admin).send({ reason: 'Not needed' });
      assert.equal(cantReject.status, 409);

      const owner = await partnerLogin('9848012345');
      const blocked = await request(app).post('/api/admin/boutiques/sri-vani/block').set('authorization', admin).expect(200);
      assert.equal(blocked.body.message, 'Sri Vani Boutique blocked · they can’t log in or take orders.');
      assert.equal(blocked.body.data.online, false);
      assert.equal(await prisma.session.count({ where: { actorId: owner.id, revokedAt: null } }), 0);
      assert.equal((await request(app).get('/api/boutiques/sri-vani')).status, 404);
      const approveBlocked = await request(app).post('/api/admin/boutiques/sri-vani/approve').set('authorization', admin);
      assert.equal(approveBlocked.status, 409);
      await request(app).post('/api/admin/boutiques/sri-vani/unblock').set('authorization', admin).expect(200);
      await request(app).get('/api/boutiques/sri-vani').expect(200);
    });

    it('adds a boutique that is live at once; refuses a taken number; edits details and prices', async () => {
      const admin = await adminToken();
      const body = { phone: '9123456780', name: 'Kavya Couture', ownerName: 'Kavya Nair', address: 'Plot 12, Madhapur Main Road', area: 'Madhapur', offer: '₹50 off' };
      const res = await request(app).post('/api/admin/boutiques').set('authorization', admin).send(body);
      assert.equal(res.status, 201);
      assert.equal(res.body.message, 'Kavya Couture added and live · the owner logs in with 9123456780.');
      assert.equal(res.body.data.status, 'approved');
      assert.equal(res.body.data.freeBookingsLeft, 3);
      const taken = await request(app).post('/api/admin/boutiques').set('authorization', admin).send({ ...body, name: 'Another Name' });
      assert.equal(taken.status, 409);
      assert.equal(taken.body.message, 'This mobile number already has a boutique.');

      const { token } = await partnerLogin('9123456780');
      const mine = await request(app).get('/api/partner/boutique').set('authorization', token).expect(200);
      assert.equal(mine.body.data.boutique.name, 'Kavya Couture');

      const edit = await request(app).patch('/api/admin/boutiques/kavya-couture').set('authorization', admin).send({ tagline: 'Designer blouses', dressCommissionPct: 20 }).expect(200);
      assert.equal(edit.body.message, 'Kavya Couture saved.');
      assert.equal(edit.body.data.dressCommissionPct, 20);

      const nothing = await request(app).patch('/api/admin/boutiques/kavya-couture/prices').set('authorization', admin).send({});
      assert.equal(nothing.status, 400);
      await request(app).patch('/api/admin/boutiques/kavya-couture/prices').set('authorization', admin).send({ prices: { blouse: 800, gown: 1900 } }).expect(200);
      const prices = await request(app).patch('/api/admin/boutiques/kavya-couture/prices').set('authorization', admin).send({ prices: { gown: null }, designCharges: { lehenga: { heavy: 900 } } }).expect(200);
      assert.deepEqual(prices.body.data.rateCard, { prices: { blouse: 800 }, designCharges: { lehenga: { heavy: 900 } } });
      const badLevel = await request(app).patch('/api/admin/boutiques/kavya-couture/prices').set('authorization', admin).send({ designCharges: { lehenga: { custom: 100 } } });
      assert.equal(badLevel.status, 422);

      const owner = await prisma.partnerAccount.findUniqueOrThrow({ where: { phone: '+919123456780' }, select: { id: true } });
      const newPhone = await request(app).patch('/api/admin/boutiques/kavya-couture').set('authorization', admin).send({ phone: '9123456781' }).expect(200);
      assert.equal(newPhone.body.data.phone, '9123456781');
      assert.equal(await prisma.session.count({ where: { actorId: owner.id, revokedAt: null } }), 0, 'signed out: logs in with the new number');
    });

    it('support can look but not change; the admin can take a gallery photo down', async () => {
      await addBoutique({ id: 'sri-vani', name: 'Sri Vani Boutique', phone: '9848012345', km: 1 });
      const support = await adminToken('support');
      await request(app).get('/api/admin/boutiques/sri-vani').set('authorization', support).expect(200);
      assert.equal((await request(app).post('/api/admin/boutiques/sri-vani/block').set('authorization', support)).status, 403);
      const missing = await request(app).get('/api/admin/boutiques/nobody').set('authorization', support);
      assert.equal(missing.status, 404);

      const admin = await adminToken();
      const photo = await prisma.boutiquePhoto.findFirstOrThrow({ where: { boutiqueId: 'sri-vani' } });
      const res = await request(app).delete(`/api/admin/boutiques/sri-vani/photos/${photo.id}`).set('authorization', admin).expect(200);
      assert.equal(res.body.message, 'Photo removed from the gallery.');
      assert.equal(await prisma.boutiquePhoto.count(), 0);
    });
  });
});
