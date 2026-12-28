import { hasTestDb } from '../helpers/env.js';
import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { DEFAULT_CONTENT, DEFAULT_SERVICES } from '../../src/contract/index.js';
import { prisma } from '../../src/db/prisma.js';
import { hashPassword } from '../../src/lib/crypto.js';
import { todayIst } from '../../src/modules/orders/orders.service.js';
import { afterResponseSettled } from '../../src/services/afterResponse.js';
import { saveSettings } from '../../src/services/settings.js';
import { clearTables, migrateTestDatabase, seedCoupons } from '../helpers/db.js';

/** Phase 9 against a real MySQL database: coupons, rewards (scratch cards, referral), app content, reviews. */
const app = createApp();
const skip = hasTestDb ? false : 'set TEST_DATABASE_URL in .env to run the database tests';

const inDays = (n: number) => {
  const d = new Date(`${todayIst()}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const VISIT = { date: inDays(2), time: '4:00 PM' };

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

async function login(phone: string, appName: 'customer' | 'partner') {
  await request(app).post('/api/auth/otp/request').send({ phone, app: appName }).expect(200);
  const res = await request(app).post('/api/auth/otp/verify').send({ phone, app: appName, code: '1234' }).expect(200);
  return `Bearer ${res.body.data.accessToken}`;
}

/** Sri Vani: blouse ₹700 (+₹200 medium), lehenga ₹2,000; its commission-free bookings already used. */
async function addBoutique() {
  const partner = await prisma.partnerAccount.create({ data: { phone: '+919555000111', name: 'Lakshmi Devi', status: 'active' } });
  await prisma.boutique.create({
    data: {
      id: 'sri-vani',
      code: 'TLR0111',
      partnerId: partner.id,
      name: 'Sri Vani Boutique',
      ownerName: 'Lakshmi Devi',
      address: 'Road No. 10, Jubilee Hills',
      area: 'Jubilee Hills',
      tags: [],
      closedOn: [],
      online: true,
      fastrack: true,
      approvedAt: new Date('2026-01-01'),
      freeBookingsLeft: 0,
      depositAmount: 0,
      depositStatus: 'notDue',
      rating: 4.8,
      reviewsCount: 1200,
      prices: { create: [{ itemId: 'blouse', price: 700 }, { itemId: 'lehenga', price: 2000 }] },
      designCharges: { create: [{ serviceId: 'blouse', levelKey: 'medium', amount: 200 }] },
    },
  });
}

async function addCustomer(phone: string, name: string, referralCode: string | null = null) {
  return prisma.customer.create({
    data: {
      phone: `+91${phone}`,
      name,
      referralCode,
      area: 'Jubilee Hills',
      addresses: { create: { label: 'Home', flat: 'Flat 302', line1: 'Pearl Plaza, Road No. 36', area: 'Jubilee Hills', city: 'Hyderabad', pincode: '500033', isDefault: true } },
    },
    include: { addresses: true },
  });
}

const booking = (addressId: string, extra: Record<string, unknown> = {}) => ({
  boutiqueId: 'sri-vani',
  items: [{ itemId: 'blouse', person: 'Priya', designLevelId: 'medium' }],
  visit: VISIT,
  addressId,
  ...extra,
});

/** Skips to "out for delivery, balance in cash" — the steps in between are covered by the orders tests. */
async function readyToDeliver(id: string) {
  await prisma.order.update({ where: { id }, data: { status: 'outForDelivery', billFinal: true, balanceMethod: 'cash', bookingNo: 9, commissionPct: 15 } });
}

describe('Phase 9: offers, rewards, content and reviews', { skip }, () => {
  before(() => migrateTestDatabase());
  beforeEach(async () => {
    await clearTables();
    await seedServices();
    await seedCoupons();
  });
  after(async () => {
    await clearTables();
    await prisma.$disconnect();
  });

  it('admin coupons: add, list with uses, switch off and expire (customers are told why), delete; the apps get the live list', async () => {
    await addBoutique();
    const priya = await addCustomer('9876543210', 'Priya Sharma', 'PRIYA100');
    const admin = await adminToken();
    const customer = await login('9876543210', 'customer');

    const bad = await request(app).post('/api/admin/coupons').set('authorization', admin).send({ code: 'x', title: 'Hi', flat: 50 }).expect(422);
    assert.equal(bad.body.fields.code, 'Code: 4–15 capital letters or digits.');
    const both = await request(app).post('/api/admin/coupons').set('authorization', admin).send({ code: 'NEW50', title: '₹50 off', flat: 50, percent: 10 }).expect(422);
    assert.equal(both.body.fields.flat, 'Choose ₹ off or % off, not both.');
    const dup = await request(app).post('/api/admin/coupons').set('authorization', admin).send({ code: 'fest25', title: 'Again', flat: 50 }).expect(409);
    assert.equal(dup.body.message, 'A coupon FEST25 already exists.');
    const referral = await request(app).post('/api/admin/coupons').set('authorization', admin).send({ code: 'PRIYA100', title: 'Mine', flat: 50 }).expect(409);
    assert.equal(referral.body.message, 'PRIYA100 is a customer’s referral code · choose another code.');

    const added = await request(app).post('/api/admin/coupons').set('authorization', admin).send({ code: 'new50', title: '₹50 off', description: 'New year', flat: 50, minOrder: 500 }).expect(201);
    assert.equal(added.body.message, 'Coupon NEW50 saved.');
    assert.deepEqual({ ...added.body.data, createdAt: undefined }, { code: 'NEW50', title: '₹50 off', description: 'New year', flat: 50, minOrder: 500, active: true, uses: 0, createdAt: undefined });

    await request(app).post('/api/me/orders').set('authorization', customer).send(booking(priya.addresses[0]!.id, { couponCode: 'NEW50' })).expect(201);
    const list = await request(app).get('/api/admin/coupons?search=new').set('authorization', admin).expect(200);
    assert.equal(list.body.data.length, 1);
    assert.equal(list.body.data[0].uses, 1);

    let config = await request(app).get('/api/config').expect(200);
    assert.deepEqual(config.body.data.coupons.map((c: { code: string }) => c.code), ['FIRST100', 'FEST25', 'MAGGAM150', 'BRIDE', 'NEW50']);

    const off = await request(app).patch('/api/admin/coupons/NEW50').set('authorization', admin).send({ active: false }).expect(200);
    assert.equal(off.body.message, 'Coupon NEW50 turned off · customers can’t use it now.');
    const offCheck = await request(app).post('/api/me/orders/coupon').set('authorization', customer).send({ code: 'new50', stitching: 900 }).expect(422);
    assert.equal(offCheck.body.message, 'This coupon isn’t available right now.');

    await request(app).patch('/api/admin/coupons/FEST25').set('authorization', admin).send({ validTill: '2025-01-01' }).expect(200);
    const expired = await request(app).post('/api/me/orders/coupon').set('authorization', customer).send({ code: 'FEST25', stitching: 900 }).expect(422);
    assert.equal(expired.body.message, 'This coupon has expired.');
    config = await request(app).get('/api/config').expect(200);
    assert.deepEqual(config.body.data.coupons.map((c: { code: string }) => c.code), ['FIRST100', 'MAGGAM150', 'BRIDE']);

    // ₹ off → % off clears the ₹; the code itself can't change.
    const pct = await request(app).patch('/api/admin/coupons/BRIDE').set('authorization', admin).send({ percent: 20, maxOff: 300 }).expect(200);
    assert.equal(pct.body.data.flat, undefined);
    assert.equal(pct.body.data.percent, 20);
    await request(app).patch('/api/admin/coupons/BRIDE').set('authorization', admin).send({ code: 'GROOM' }).expect(400);

    const del = await request(app).delete('/api/admin/coupons/NEW50').set('authorization', admin).expect(200);
    assert.equal(del.body.message, 'Coupon NEW50 deleted.');
    const support = await adminToken('support');
    await request(app).post('/api/admin/coupons').set('authorization', support).send({ code: 'NOPE99', title: 'No', flat: 10 }).expect(403);
  });

  it('referral: a friend’s code on her first booking takes the referral reward off; the friend gets it at delivery; never her own code or a 2nd booking', async () => {
    await addBoutique();
    await addCustomer('9876543210', 'Priya Sharma', 'PRIYA100');
    const sneha = await addCustomer('9849012345', 'Sneha Reddy', 'SNEHA200');
    const priyaToken = await login('9876543210', 'customer');
    const snehaToken = await login('9849012345', 'customer');

    const own = await request(app).post('/api/me/orders/coupon').set('authorization', priyaToken).send({ code: 'priya100', stitching: 900 }).expect(422);
    assert.equal(own.body.message, 'That’s your own referral code · share it with friends instead.');

    const check = await request(app).post('/api/me/orders/coupon').set('authorization', snehaToken).send({ code: 'priya100', stitching: 900 }).expect(200);
    assert.deepEqual(check.body.data, { code: 'PRIYA100', amount: 100 });
    const booked = await request(app).post('/api/me/orders').set('authorization', snehaToken).send(booking(sneha.addresses[0]!.id, { couponCode: 'PRIYA100' })).expect(201);
    assert.equal(booked.body.data.bill.discount, 100);
    assert.equal(booked.body.data.coupon.code, 'PRIYA100');
    const again = await request(app).post('/api/me/orders').set('authorization', snehaToken).send(booking(sneha.addresses[0]!.id, { couponCode: 'PRIYA100' })).expect(422);
    assert.equal(again.body.fields.couponCode, 'A friend’s referral code works only on your first booking.');

    // Delivered (with a rating): Priya gets ₹100 into her rewards and hears about it; Sneha gets a scratch card.
    await readyToDeliver(booked.body.data.id);
    await request(app).post(`/api/me/orders/${booked.body.data.id}/confirm-delivery`).set('authorization', snehaToken).send({ rating: 5, review: 'Lovely work' }).expect(200);
    await afterResponseSettled();
    const priyaRewards = await request(app).get('/api/me/rewards').set('authorization', priyaToken).expect(200);
    assert.equal(priyaRewards.body.data.balance, 100);
    assert.equal(priyaRewards.body.data.totalWon, 100);
    assert.equal(priyaRewards.body.data.referrals, 1);
    assert.equal(priyaRewards.body.data.referralCode, 'PRIYA100');
    const note = await prisma.notification.findFirst({ where: { title: '₹100 referral reward' } });
    assert.ok(note, 'Priya hears about her referral reward');
    const snehaRewards = await request(app).get('/api/me/rewards').set('authorization', snehaToken).expect(200);
    assert.equal(snehaRewards.body.data.cards.length, 1);
    assert.equal(snehaRewards.body.data.cards[0].scratched, false);
    assert.equal(snehaRewards.body.data.cards[0].amount, 0, 'hidden until scratched');
  });

  it('rewards: rating gives a scratch card; scratching adds it; the next booking uses it by itself; cancelling gives it back', async () => {
    await addBoutique();
    await saveSettings({ scratchMin: 60, scratchMax: 60 });
    const priya = await addCustomer('9876543210', 'Priya Sharma', 'PRIYA100');
    const customer = await login('9876543210', 'customer');
    const first = await request(app).post('/api/me/orders').set('authorization', customer).send(booking(priya.addresses[0]!.id)).expect(201);
    await readyToDeliver(first.body.data.id);
    await request(app).post(`/api/me/orders/${first.body.data.id}/confirm-delivery`).set('authorization', customer).send({}).expect(200);
    let rewards = await request(app).get('/api/me/rewards').set('authorization', customer).expect(200);
    assert.equal(rewards.body.data.cards.length, 0, 'no card until she rates');

    await request(app).post(`/api/me/orders/${first.body.data.id}/rate`).set('authorization', customer).send({ rating: 4 }).expect(200);
    await request(app).post(`/api/me/orders/${first.body.data.id}/rate`).set('authorization', customer).send({ rating: 5, review: 'Better than I hoped' }).expect(200);
    rewards = await request(app).get('/api/me/rewards').set('authorization', customer).expect(200);
    assert.equal(rewards.body.data.cards.length, 1, 'one card per order, even when the rating changes');
    const cardId = rewards.body.data.cards[0].id;
    const scratched = await request(app).post(`/api/me/rewards/cards/${cardId}/scratch`).set('authorization', customer).expect(200);
    assert.equal(scratched.body.message, 'You won ₹60 · it comes off your next booking.');
    assert.equal(scratched.body.data.balance, 60);
    assert.equal(scratched.body.data.cards[0].amount, 60);
    await request(app).post(`/api/me/rewards/cards/${cardId}/scratch`).set('authorization', customer).expect(409);
    const profile = await request(app).get('/api/me/profile').set('authorization', customer).expect(200);
    assert.equal(profile.body.data.rewardsBalance, 60);

    // Blouse ₹900 (medium): ₹60 rewards off → ₹840 + ₹100 home visit.
    const second = await request(app).post('/api/me/orders').set('authorization', customer).send(booking(priya.addresses[0]!.id)).expect(201);
    assert.equal(second.body.data.bill.rewards, 60);
    assert.equal(second.body.data.bill.customerTotal, 940);
    assert.equal((await prisma.customer.findUniqueOrThrow({ where: { id: priya.id } })).rewardsBalance, 0);
    // The boutique's earning doesn't change: rewards are paid by us.
    const row = await prisma.order.findUniqueOrThrow({ where: { id: second.body.data.id } });
    assert.equal(row.partnerEarning + row.commission, 1000);

    await request(app).post(`/api/me/orders/${second.body.data.id}/cancel`).set('authorization', customer).send({}).expect(200);
    rewards = await request(app).get('/api/me/rewards').set('authorization', customer).expect(200);
    assert.equal(rewards.body.data.balance, 60, 'cancelled: the rewards come back');
    const entries = await prisma.rewardEntry.findMany({ where: { customerId: priya.id }, orderBy: { createdAt: 'asc' } });
    assert.deepEqual(entries.map(e => [e.kind, e.amount, e.balanceAfter]), [['scratch', 60, 60], ['used', -60, 0], ['returned', 60, 60]]);
    // She sees the same history, newest first.
    assert.deepEqual(rewards.body.data.entries.map((e: { kind: string; amount: number }) => [e.kind, e.amount]), [['returned', 60], ['used', -60], ['scratch', 60]]);

    // The team adds rewards by hand (money permission), never below zero.
    const admin = await adminToken();
    const add = await request(app).post(`/api/admin/customers/${priya.id}/rewards`).set('authorization', admin).send({ amount: 40, note: 'Sorry for the delay' }).expect(200);
    assert.equal(add.body.message, 'Added ₹40 to her rewards · balance ₹100.');
    assert.equal(add.body.data.rewardsBalance, 100);
    const tooMuch = await request(app).post(`/api/admin/customers/${priya.id}/rewards`).set('authorization', admin).send({ amount: -500, note: 'Mistake' }).expect(400);
    assert.equal(tooMuch.body.message, 'Her rewards are ₹100 · you can take at most that.');
  });

  it('app content: defaults until saved, one section at a time (checked), sent with /config', async () => {
    const admin = await adminToken();
    let config = await request(app).get('/api/config').expect(200);
    assert.deepEqual(config.body.data.content.popularSearches, DEFAULT_CONTENT.popularSearches);

    const same = await request(app).put('/api/admin/content/popularSearches').set('authorization', admin).send(DEFAULT_CONTENT.popularSearches).expect(400);
    assert.equal(same.body.message, 'Nothing to save — change something first.');
    const dup = await request(app).put('/api/admin/content/popularSearches').set('authorization', admin).send(['Kurti', 'kurti']).expect(422);
    assert.equal(dup.body.message.length > 0, true);
    const saved = await request(app).put('/api/admin/content/popularSearches').set('authorization', admin).send(['Bridal', 'Maggam']).expect(200);
    assert.equal(saved.body.message, 'Popular searches saved · the apps show it the next time they open.');

    const support = { ...DEFAULT_CONTENT.support, phone: '+91 40 1111 2222' };
    await request(app).put('/api/admin/content/support').set('authorization', admin).send(support).expect(200);
    const badPhone = await request(app).put('/api/admin/content/support').set('authorization', admin).send({ ...support, email: 'nope' }).expect(422);
    assert.equal(badPhone.body.fields.email, 'Enter a valid email.');
    await request(app).put('/api/admin/content/unknown').set('authorization', admin).send({}).expect(422);

    config = await request(app).get('/api/config').expect(200);
    assert.deepEqual(config.body.data.content.popularSearches, ['Bridal', 'Maggam']);
    assert.equal(config.body.data.content.support.phone, '+91 40 1111 2222');
    assert.deepEqual(config.body.data.content.faqs, DEFAULT_CONTENT.faqs, 'unsaved sections stay as they were');

    const support2 = await adminToken('support');
    await request(app).put('/api/admin/content/popularSearches').set('authorization', support2).send(['Gown']).expect(403);
  });

  it('reviews: customers and the boutique see visible ones with a summary; the team hides or removes one and the rating follows', async () => {
    await addBoutique();
    const priya = await addCustomer('9876543210', 'Priya Sharma', 'PRIYA100');
    const sneha = await addCustomer('9849012345', 'Sneha Reddy', 'SNEHA200');
    const tokens = { priya: await login('9876543210', 'customer'), sneha: await login('9849012345', 'customer') };
    for (const [who, c, rating, text] of [['priya', priya, 5, 'Perfect fitting'], ['sneha', sneha, 2, 'Call me outside the app for cheaper']] as const) {
      const o = await request(app).post('/api/me/orders').set('authorization', tokens[who]).send(booking(c.addresses[0]!.id)).expect(201);
      await readyToDeliver(o.body.data.id);
      await request(app).post(`/api/me/orders/${o.body.data.id}/confirm-delivery`).set('authorization', tokens[who]).send({ rating, review: text }).expect(200);
    }
    let b = await prisma.boutique.findUniqueOrThrow({ where: { id: 'sri-vani' } });
    assert.deepEqual([b.rating, b.reviewsCount], [3.5, 2], 'the rating is the average of real reviews');

    const pub = await request(app).get('/api/boutiques/sri-vani/reviews').expect(200);
    assert.equal(pub.body.data.length, 2);
    assert.equal(pub.body.data[0].customerName, 'Sneha R.');
    assert.equal(pub.body.data[0].title, 'Blouse');
    assert.deepEqual(pub.body.meta.summary, { rating: 3.5, count: 2, stars: { 1: 0, 2: 1, 3: 0, 4: 0, 5: 1 } });

    const admin = await adminToken('support');
    const list = await request(app).get('/api/admin/reviews?rating=2').set('authorization', admin).expect(200);
    assert.equal(list.body.data.length, 1);
    assert.equal(list.body.data[0].customerName, 'Sneha Reddy');
    const low = await request(app).get('/api/admin/reviews?rating=low').set('authorization', admin).expect(200);
    const high = await request(app).get('/api/admin/reviews?rating=high').set('authorization', admin).expect(200);
    assert.deepEqual([low.body.data.length, high.body.data.length], [1, 1], 'low = 3★ and below, high = 4★ and above');
    const orderId = list.body.data[0].orderId;
    const hid = await request(app).patch(`/api/admin/reviews/${orderId}`).set('authorization', admin).send({ hidden: true }).expect(200);
    assert.equal(hid.body.message, 'Review hidden · customers don’t see it and it doesn’t count in the rating.');
    await request(app).patch(`/api/admin/reviews/${orderId}`).set('authorization', admin).send({ hidden: true }).expect(400);
    b = await prisma.boutique.findUniqueOrThrow({ where: { id: 'sri-vani' } });
    assert.deepEqual([b.rating, b.reviewsCount], [5, 1]);
    const after = await request(app).get('/api/boutiques/sri-vani/reviews').expect(200);
    assert.equal(after.body.data.length, 1);
    const partner = await login('9555000111', 'partner');
    const mine = await request(app).get('/api/partner/reviews').set('authorization', partner).expect(200);
    assert.equal(mine.body.data.length, 1);
    assert.equal(mine.body.data[0].text, 'Perfect fitting');
    const hidden = await request(app).get('/api/admin/reviews?hidden=true').set('authorization', admin).expect(200);
    assert.equal(hidden.body.data.length, 1);

    const removed = await request(app).delete(`/api/admin/reviews/${orderId}`).set('authorization', admin).expect(200);
    assert.equal(removed.body.message, 'Review removed · the boutique’s rating is updated.');
    const all = await request(app).get('/api/admin/reviews').set('authorization', admin).expect(200);
    assert.equal(all.body.data.length, 1);
  });
});
