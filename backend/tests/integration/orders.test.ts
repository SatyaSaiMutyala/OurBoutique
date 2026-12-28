import { hasTestDb } from '../helpers/env.js';
import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { createHmac } from 'node:crypto';
import { DEFAULT_SERVICES, MEASUREMENT_FIELDS, testCheckoutResult } from '../../src/contract/index.js';
import { TEST_WEBHOOK_SECRET } from '../../src/services/payments/index.js';
import { prisma } from '../../src/db/prisma.js';
import { hashPassword } from '../../src/lib/crypto.js';
import { saveSettings } from '../../src/services/settings.js';
import { todayIst } from '../../src/modules/orders/orders.service.js';
import { afterResponseSettled } from '../../src/services/afterResponse.js';
import { pushLog } from '../../src/services/push/log.js';
import { clearTables, migrateTestDatabase, seedCoupons } from '../helpers/db.js';

/** Phase 4 against a real MySQL database: booking, the order lifecycle, the admin stepping in. */
const app = createApp();
const skip = hasTestDb ? false : 'set TEST_DATABASE_URL in .env to run the database tests';

const inDays = (n: number) => {
  const d = new Date(`${todayIst()}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const VISIT = { date: inDays(2), time: '4:00 PM' };
const PRIYA = [36, 30, 38, 14, 10, 16, 14, 6];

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

/** An approved, online boutique with blouse ₹700 (+₹200 medium) and lehenga ₹2,000. */
async function addBoutique(opts: { id?: string; phone?: string; freeBookingsLeft?: number; depositStatus?: 'notDue' | 'due' | 'paid'; online?: boolean; status?: 'active' | 'pending' } = {}) {
  const id = opts.id ?? 'sri-vani';
  const phone = opts.phone ?? '9555000111';
  const partner = await prisma.partnerAccount.create({ data: { phone: `+91${phone}`, name: 'Lakshmi Devi', status: opts.status ?? 'active' } });
  await prisma.boutique.create({
    data: {
      id,
      code: `TLR${phone.slice(-4)}`,
      partnerId: partner.id,
      name: id === 'sri-vani' ? 'Sri Vani Boutique' : 'Manju Fashion Hub',
      ownerName: 'Lakshmi Devi',
      address: 'Road No. 10, Jubilee Hills',
      area: 'Jubilee Hills',
      tags: [],
      closedOn: [],
      online: opts.online ?? true,
      fastrack: true,
      approvedAt: new Date('2026-01-01'),
      freeBookingsLeft: opts.freeBookingsLeft ?? 3,
      depositAmount: 2000,
      depositStatus: opts.depositStatus ?? 'notDue',
      prices: { create: [{ itemId: 'blouse', price: 700 }, { itemId: 'lehenga', price: 2000 }] },
      designCharges: { create: [{ serviceId: 'blouse', levelKey: 'medium', amount: 200 }, { serviceId: 'blouse', levelKey: 'heavy', amount: 500 }] },
    },
  });
  return { partnerPhone: phone };
}

async function addCustomer(phone = '9876543210', name = 'Priya Sharma') {
  return prisma.customer.create({
    data: { phone: `+91${phone}`, name, area: 'Jubilee Hills', addresses: { create: { label: 'Home', flat: 'Flat 302', line1: 'Pearl Plaza, Road No. 36', area: 'Jubilee Hills', city: 'Hyderabad', pincode: '500033', isDefault: true } } },
    include: { addresses: true },
  });
}

const booking = (addressId: string, extra: Record<string, unknown> = {}) => ({
  boutiqueId: 'sri-vani',
  items: [
    { itemId: 'blouse', person: 'Priya', designLevelId: 'medium' },
    { itemId: 'blouse', person: 'Amma', designLevelId: 'basic' },
  ],
  visit: VISIT,
  addressId,
  ...extra,
});

/** Pays online the way the apps do in test mode: open the checkout, send back the test result. */
async function payOnline(token: string, id: string, part: 'advance' | 'balance', via = 'PhonePe') {
  const checkout = await request(app).post(`/api/me/orders/${id}/checkout`).set('authorization', token).send({ part }).expect(200);
  return request(app).post(`/api/me/orders/${id}/checkout/verify`).set('authorization', token).send(testCheckoutResult(checkout.body.data, via));
}

describe('Phase 4: tailoring orders', { skip }, () => {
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

  it('books for free, then walks the whole lifecycle: accept → measure → advance → stages → handover → balance → delivered', async () => {
    await addBoutique();
    const priya = await addCustomer();
    await prisma.deliveryAgent.create({ data: { id: 'ag-ramesh', name: 'Ramesh', phone: '+919700011223', area: 'Jubilee Hills', vehicle: 'Bike' } });
    const customer = await login('9876543210', 'customer');
    const partner = await login('9555000111', 'partner');

    // Booking: prices from the rate card, FIRST100 off the stitching, the home visit free from ₹1,500.
    const booked = await request(app)
      .post('/api/me/orders')
      .set('authorization', customer)
      .send(booking(priya.addresses[0]!.id, { couponCode: 'first100', notes: 'Boat neck please' }))
      .expect(201);
    const o = booked.body.data;
    assert.equal(o.id, 'MB1045');
    assert.equal(o.status, 'request');
    assert.equal(o.title, 'Blouse × 2');
    assert.deepEqual(o.items.map((i: { price: number }) => i.price), [900, 700]);
    assert.deepEqual(o.bill, { stitching: 1600, homeVisit: 100, fastrack: 0, visitWaiver: 100, discount: 100, rewards: 0, customerTotal: 1500, advance: 600, balance: 900, final: false });
    assert.equal(o.coupon.code, 'FIRST100');
    assert.equal(o.visit.code, 'TV1045');
    assert.equal(o.visit.address, 'Flat 302, Pearl Plaza, Road No. 36, Jubilee Hills');
    assert.equal(o.earning, undefined, 'the customer never sees the commission');
    assert.match(booked.body.message, /Booked for free! Sri Vani Boutique will confirm/);

    // The boutique sees it, without her number or the visit code.
    const list = await request(app).get('/api/partner/orders?status=request').set('authorization', partner).expect(200);
    assert.equal(list.body.data.length, 1);
    assert.equal(list.body.data[0].visit.code, undefined);
    assert.equal(list.body.data[0].customer.phone, undefined);

    // Nothing to pay before the tailor has measured.
    const early = await request(app).post('/api/me/orders/MB1045/checkout').set('authorization', customer).send({ part: 'advance' }).expect(409);
    assert.equal(early.body.message, 'There’s nothing to pay on this order right now.');

    // Accept: the boutique's first booking is free of commission.
    const acc = await request(app).post('/api/partner/orders/MB1045/accept').set('authorization', partner).expect(200);
    assert.equal(acc.body.data.status, 'accepted');
    assert.deepEqual(acc.body.data.earning, { bookingNo: 1, commissionPct: 0, commission: 0, partnerEarning: 1700, freeBooking: true });
    const b = await prisma.boutique.findUniqueOrThrow({ where: { id: 'sri-vani' } });
    assert.equal(b.bookingsDone, 1);
    assert.equal(b.freeBookingsLeft, 2);

    // The visit: wrong code, missing values, then everything.
    const values = PRIYA;
    const wrong = await request(app).post('/api/partner/orders/MB1045/visit-code').set('authorization', partner).send({ code: '9999' }).expect(400);
    assert.equal(wrong.body.message, 'Code doesn’t match · ask the customer for the code shown in her app.');
    await request(app).post('/api/partner/orders/MB1045/visit-code').set('authorization', partner).send({ code: 'TV1045' }).expect(200);
    const half = await request(app)
      .post('/api/partner/orders/MB1045/measurements')
      .set('authorization', partner)
      .send({ code: '1045', people: [{ person: 'Priya', values: [36, 30, null, null, null, null, null, null] }] })
      .expect(422);
    assert.equal(half.body.message, 'Fill all the measurements for Priya.');
    const measured = await request(app)
      .post('/api/partner/orders/MB1045/measurements')
      .set('authorization', partner)
      .send({ code: '1045', people: [{ person: 'Priya', values }, { person: 'Amma', values: values.map(v => v + 1) }], fabricNote: 'Silk, 2 pieces' })
      .expect(200);
    assert.equal(measured.body.data.status, 'awaitingPayment');
    assert.equal(measured.body.data.bill.final, true);
    assert.equal(measured.body.data.measurements.takenBy, 'Lakshmi Devi');
    assert.equal(measured.body.data.measurements.people.length, 2);
    assert.equal(measured.body.message, 'Measurements saved · Priya Sharma pays the advance ₹600 in her app.');
    assert.equal(MEASUREMENT_FIELDS.length, measured.body.data.measurements.people[0].values.length);

    // She can't cancel any more; she pays the advance.
    const late = await request(app).post('/api/me/orders/MB1045/cancel').set('authorization', customer).send({}).expect(409);
    assert.match(late.body.message, /can’t be cancelled now/);
    const paid = await payOnline(customer, 'MB1045', 'advance', 'UPI');
    assert.equal(paid.status, 200);
    assert.equal(paid.body.data.status, 'fabricCollected');
    assert.equal(paid.body.message, 'Advance ₹600 paid · stitching starts now.');

    for (const status of ['cutting', 'stitching', 'qualityCheck', 'ready']) {
      await request(app).post('/api/partner/orders/MB1045/stage').set('authorization', partner).send({ status }).expect(200);
    }
    const same = await request(app).post('/api/partner/orders/MB1045/stage').set('authorization', partner).send({ status: 'ready' }).expect(400);
    assert.equal(same.body.message, 'The order is already at Ready for delivery.');

    // Off by default: no delivery partners to choose, and handing to one is refused.
    const none = await request(app).get('/api/partner/delivery-agents').set('authorization', partner).expect(200);
    assert.deepEqual(none.body.data, []);
    const refused = await request(app).post('/api/partner/orders/MB1045/handover').set('authorization', partner).send({ by: 'agent', agentId: 'ag-ramesh' }).expect(400);
    assert.equal(refused.body.code, 'delivery_partners_off');
    await saveSettings({ deliveryPartners: true });
    const agents = await request(app).get('/api/partner/delivery-agents').set('authorization', partner).expect(200);
    assert.equal(agents.body.data[0].name, 'Ramesh');
    const handed = await request(app).post('/api/partner/orders/MB1045/handover').set('authorization', partner).send({ by: 'agent', agentId: 'ag-ramesh' }).expect(200);
    assert.equal(handed.body.data.status, 'outForDelivery');
    assert.equal(handed.body.data.delivery.agent.name, 'Ramesh');

    // Delivery needs the balance settled first; she chooses cash.
    const tooSoon = await request(app).post('/api/me/orders/MB1045/confirm-delivery').set('authorization', customer).send({}).expect(400);
    assert.equal(tooSoon.body.message, 'Please pay the balance (or choose cash) before confirming delivery.');
    const cash = await request(app).post('/api/me/orders/MB1045/pay').set('authorization', customer).send({ part: 'balance', method: 'cash' }).expect(200);
    assert.equal(cash.body.message, 'Please pay ₹900 in cash when your order arrives.');
    const done = await request(app).post('/api/me/orders/MB1045/confirm-delivery').set('authorization', customer).send({ rating: 5, review: 'Perfect fit' }).expect(200);
    assert.equal(done.body.data.status, 'delivered');
    assert.equal(done.body.data.balancePayment.method, 'cash');
    assert.ok(done.body.data.balancePayment.paidAt);
    assert.deepEqual(
      done.body.data.timeline.map((t: { status: string }) => t.status),
      ['request', 'accepted', 'awaitingPayment', 'fabricCollected', 'cutting', 'stitching', 'qualityCheck', 'ready', 'outForDelivery', 'delivered'],
    );
    const after = await prisma.boutique.findUniqueOrThrow({ where: { id: 'sri-vani' } });
    assert.equal(after.ordersDone, 1);
    assert.equal(after.reviewsCount, 1);
    assert.equal(after.rating, 5);

    // Her list: newest first; past orders.
    const mine = await request(app).get('/api/me/orders?status=past').set('authorization', customer).expect(200);
    assert.equal(mine.body.data[0].id, 'MB1045');
    assert.equal(mine.body.meta.total, 1);
  });

  it('refuses bookings that can’t be made, with a sentence on the field', async () => {
    await addBoutique();
    await addBoutique({ id: 'manju-fashion-hub', phone: '9555000222', online: false });
    const priya = await addCustomer();
    const other = await addCustomer('9849012345', 'Sneha Reddy');
    const customer = await login('9876543210', 'customer');
    const addressId = priya.addresses[0]!.id;

    const gown = await request(app).post('/api/me/orders').set('authorization', customer).send(booking(addressId, { items: [{ itemId: 'gown', person: 'Priya', designLevelId: 'basic' }] })).expect(422);
    assert.equal(gown.body.message, 'Gown isn’t offered by this boutique any more. Please choose your items again.');
    assert.ok(gown.body.fields['items.0.itemId']);

    const offline = await request(app).post('/api/me/orders').set('authorization', customer).send(booking(addressId, { boutiqueId: 'manju-fashion-hub' })).expect(400);
    assert.equal(offline.body.message, 'Manju Fashion Hub isn’t taking new bookings right now. Please pick another boutique.');

    const slot = await request(app).post('/api/me/orders').set('authorization', customer).send(booking(addressId, { visit: { date: VISIT.date, time: '3:15 PM' } })).expect(422);
    assert.equal(slot.body.fields['visit.time'], 'Please pick one of the visit times shown.');
    const past = await request(app).post('/api/me/orders').set('authorization', customer).send(booking(addressId, { visit: { date: inDays(-1), time: '4:00 PM' } })).expect(422);
    assert.equal(past.body.fields['visit.date'], 'Please pick today or a later date for the visit.');
    const far = await request(app).post('/api/me/orders').set('authorization', customer).send(booking(addressId, { visit: { date: inDays(40), time: '4:00 PM' } })).expect(422);
    assert.equal(far.body.message, 'Visits can be booked up to 30 days ahead.');

    const notHers = await request(app).post('/api/me/orders').set('authorization', customer).send(booking(other.addresses[0]!.id)).expect(422);
    assert.equal(notHers.body.fields.addressId, 'We couldn’t find this address. It may have been removed.');

    const unknown = await request(app).post('/api/me/orders').set('authorization', customer).send(booking(addressId, { couponCode: 'NOPE' })).expect(422);
    assert.equal(unknown.body.fields.couponCode, 'That coupon code isn’t valid. Please check it and try again.');
    const check = await request(app).post('/api/me/orders/coupon').set('authorization', customer).send({ code: 'MAGGAM150', stitching: 1000 }).expect(422);
    assert.equal(check.body.message, 'This coupon needs stitching of ₹1,200 or more.');

    // FIRST100 only once.
    await request(app).post('/api/me/orders').set('authorization', customer).send(booking(addressId, { couponCode: 'FIRST100' })).expect(201);
    const again = await request(app).post('/api/me/orders').set('authorization', customer).send(booking(addressId, { couponCode: 'FIRST100' })).expect(422);
    assert.equal(again.body.fields.couponCode, 'This coupon is only for your first booking.');

    // Someone else's order is not found.
    const sneha = await login('9849012345', 'customer');
    await request(app).get('/api/me/orders/MB1045').set('authorization', sneha).expect(404);
  });

  it('cancels and reschedules before the visit; a custom design needs the tailor’s price', async () => {
    await addBoutique();
    const priya = await addCustomer();
    const customer = await login('9876543210', 'customer');
    const partner = await login('9555000111', 'partner');
    const addressId = priya.addresses[0]!.id;

    await request(app).post('/api/me/orders').set('authorization', customer).send(booking(addressId)).expect(201);
    const moved = await request(app).post('/api/me/orders/MB1045/reschedule').set('authorization', customer).send({ date: inDays(3), time: '6:00 PM' }).expect(200);
    assert.equal(moved.body.data.visit.time, '6:00 PM');
    assert.match(moved.body.message, /^Visit moved to .+, 6:00 PM\.$/);
    const cancelled = await request(app).post('/api/me/orders/MB1045/cancel').set('authorization', customer).send({ reason: 'Plans changed' }).expect(200);
    assert.equal(cancelled.body.data.status, 'cancelled');
    assert.equal(cancelled.body.message, 'MB1045 cancelled · nothing was charged.');
    await request(app).post('/api/partner/orders/MB1045/accept').set('authorization', partner).expect(409);

    // Custom / bridal: priced at the visit.
    const custom = await request(app)
      .post('/api/me/orders')
      .set('authorization', customer)
      .send(booking(addressId, { items: [{ itemId: 'lehenga', person: 'Priya', designLevelId: 'custom' }] }))
      .expect(201);
    const item = custom.body.data.items[0];
    assert.equal(item.awaitingQuote, true);
    await request(app).post('/api/partner/orders/MB1046/accept').set('authorization', partner).expect(200);
    const noQuote = await request(app).post('/api/partner/orders/MB1046/measurements').set('authorization', partner).send({ code: '1046', people: [{ person: 'Priya', values: PRIYA }] }).expect(422);
    assert.equal(noQuote.body.message, 'Enter your price for the custom design on Lehenga Choli.');
    const quoted = await request(app)
      .post('/api/partner/orders/MB1046/measurements')
      .set('authorization', partner)
      .send({ code: '1046', people: [{ person: 'Priya', values: PRIYA }], quotes: { [item.id]: 1500 } })
      .expect(200);
    assert.equal(quoted.body.data.items[0].price, 3500);
    assert.equal(quoted.body.data.bill.customerTotal, 3500);
    assert.equal(quoted.body.data.bill.advance, 1400);
  });

  it('counts down free bookings; a boutique with its deposit due can’t accept new orders', async () => {
    await addBoutique({ freeBookingsLeft: 1 });
    const priya = await addCustomer();
    const customer = await login('9876543210', 'customer');
    const partner = await login('9555000111', 'partner');
    const addressId = priya.addresses[0]!.id;
    await request(app).post('/api/me/orders').set('authorization', customer).send(booking(addressId)).expect(201);
    await request(app).post('/api/me/orders').set('authorization', customer).send(booking(addressId)).expect(201);

    const first = await request(app).post('/api/partner/orders/MB1045/accept').set('authorization', partner).expect(200);
    assert.equal(first.body.data.earning.commissionPct, 0);
    const b = await prisma.boutique.findUniqueOrThrow({ where: { id: 'sri-vani' } });
    assert.equal(b.freeBookingsLeft, 0);
    assert.equal(b.depositStatus, 'due');

    const blocked = await request(app).post('/api/partner/orders/MB1046/accept').set('authorization', partner).expect(403);
    assert.equal(blocked.body.code, 'deposit_due');
    assert.equal(blocked.body.message, 'Pay your ₹2,000 security deposit to take new orders. Your current orders carry on as usual.');

    await prisma.boutique.update({ where: { id: 'sri-vani' }, data: { depositStatus: 'paid' } });
    const second = await request(app).post('/api/partner/orders/MB1046/accept').set('authorization', partner).expect(200);
    assert.equal(second.body.data.earning.commissionPct, 15);
    assert.equal(second.body.data.earning.bookingNo, 2);
    assert.equal(second.body.data.earning.commission, 255);
  });

  it('tells the other side: booking → boutique, accept → customer, last free booking; a failed action tells nobody; a muted phone gets no push', async () => {
    await addBoutique({ freeBookingsLeft: 2 });
    const priya = await addCustomer();
    const customer = await login('9876543210', 'customer');
    const partner = await login('9555000111', 'partner');
    await request(app).post('/api/devices').set('authorization', partner).send({ token: 'partner-phone-token-1', platform: 'android' }).expect(200);
    await request(app).post('/api/devices').set('authorization', customer).send({ token: 'customer-phone-token-1', platform: 'ios' }).expect(200);
    pushLog.length = 0;
    const inbox = async (token: string) => (await request(app).get('/api/notifications').set('authorization', token).expect(200)).body.data as Array<{ title: string; body: string; data: unknown }>;

    await request(app).post('/api/me/orders').set('authorization', customer).send(booking(priya.addresses[0]!.id)).expect(201);
    await afterResponseSettled();
    const [booked] = await inbox(partner);
    assert.equal(booked!.title, 'New booking · #MB1045');
    assert.match(booked!.body, /^Priya · Blouse × 2 · visit \w{3}, \d{1,2} \w{3}, 4:00 PM\. Accept or decline it now\.$/);
    assert.deepEqual(booked!.data, { kind: 'order', id: 'MB1045' });
    assert.deepEqual(pushLog.map(p => [p.tokens, p.message.title]), [[['partner-phone-token-1'], 'New booking · #MB1045']]);
    assert.equal((await inbox(customer)).length, 0, 'she did it herself: nothing for her');

    // Accepting uses the second-last free booking: the customer hears, the boutique is warned.
    await request(app).post('/api/partner/orders/MB1045/accept').set('authorization', partner).expect(200);
    await afterResponseSettled();
    assert.deepEqual((await inbox(customer)).map(n => n.title), ['Sri Vani Boutique accepted your booking']);
    assert.deepEqual((await inbox(partner)).map(n => n.title).sort(), ['1 free booking left', 'New booking · #MB1045']);

    // A second accept fails (409): nobody hears anything.
    const before = await prisma.notification.count();
    await request(app).post('/api/partner/orders/MB1045/accept').set('authorization', partner).expect(409);
    await afterResponseSettled();
    assert.equal(await prisma.notification.count(), before);

    // She turns order updates off: the in-app list still fills, her phone gets no push.
    const off = await request(app).patch('/api/me/profile').set('authorization', customer).send({ pushOn: false }).expect(200);
    assert.equal(off.body.message, 'Order updates turned off · you still see them in the app.');
    assert.equal(off.body.data.pushOn, false);
    pushLog.length = 0;
    await request(app).post('/api/admin/orders/MB1045/actions').set('authorization', await adminToken()).send({ action: 'reschedule', date: inDays(3), time: '6:00 PM' }).expect(200);
    await afterResponseSettled();
    assert.equal((await inbox(customer))[0]!.title, 'Home visit moved');
    assert.deepEqual(pushLog.map(p => p.tokens), [['partner-phone-token-1']]);
  });

  it('admin broadcast: to every customer and/or boutique, once, with the reach; listed with search', async () => {
    await addBoutique();
    await addCustomer();
    await addCustomer('9876500001', 'Anitha R');
    await prisma.customer.create({ data: { phone: '+919876500002', name: 'Blocked One', status: 'blocked' } });
    const admin = await adminToken();
    const reach = await request(app).get('/api/admin/broadcasts/reach').set('authorization', admin).expect(200);
    assert.deepEqual(reach.body.data, { customers: 2, boutiques: 1, everyone: 3 });

    const bad = await request(app).post('/api/admin/broadcasts').set('authorization', admin).send({ audience: 'customers', title: 'Hi', body: 'Short' }).expect(422);
    assert.equal(bad.body.fields.title, 'Enter a title (3–60 letters).');

    const sent = await request(app).post('/api/admin/broadcasts').set('authorization', admin).send({ audience: 'customers', title: 'Diwali offer', body: 'Flat 20% off stitching this week.' }).expect(201);
    assert.equal(sent.body.message, 'Notification sent to 2 people.');
    assert.equal(sent.body.data.reach, 2);
    await afterResponseSettled();
    const rows = await prisma.notification.findMany({ where: { title: 'Diwali offer' } });
    assert.equal(rows.length, 2);
    assert.ok(rows.every(r => r.actorType === 'customer'));
    assert.deepEqual(rows[0]!.data, { kind: 'broadcast', id: sent.body.data.id });

    await request(app).post('/api/admin/broadcasts').set('authorization', admin).send({ audience: 'everyone', title: 'App update', body: 'A new version is out.' }).expect(201);
    const list = await request(app).get('/api/admin/broadcasts?search=diwali').set('authorization', admin).expect(200);
    assert.deepEqual(list.body.data.map((b: { title: string; sentBy: string }) => [b.title, b.sentBy]), [['Diwali offer', 'Test superAdmin']]);
    const support = await request(app).post('/api/admin/broadcasts').set('authorization', await adminToken('support')).send({ audience: 'everyone', title: 'Nope', body: 'Not allowed here.' });
    assert.equal(support.status, 403);
  });

  it('cash at delivery only when the admin allows it; a pending boutique has no orders', async () => {
    await addBoutique();
    await addBoutique({ id: 'manju-fashion-hub', phone: '9555000222', status: 'pending' });
    const priya = await addCustomer();
    const customer = await login('9876543210', 'customer');
    await request(app).post('/api/me/orders').set('authorization', customer).send(booking(priya.addresses[0]!.id)).expect(201);
    await prisma.order.update({ where: { id: 'MB1045' }, data: { status: 'outForDelivery', advancePaidAt: new Date() } });
    await saveSettings({ cashOnDelivery: false });
    const cash = await request(app).post('/api/me/orders/MB1045/pay').set('authorization', customer).send({ part: 'balance', method: 'cash' }).expect(400);
    assert.equal(cash.body.message, 'Cash at delivery isn’t available right now. Please pay online.');
    const old = await request(app).post('/api/me/orders/MB1045/pay').set('authorization', customer).send({ part: 'balance', method: 'online' }).expect(400);
    assert.equal(old.body.code, 'use_checkout');
    const online = await payOnline(customer, 'MB1045', 'balance');
    assert.equal(online.status, 200);
    assert.equal(online.body.message, 'Balance ₹960 paid · confirm when you receive your order.');

    const pending = await login('9555000222', 'partner');
    const res = await request(app).get('/api/partner/orders').set('authorization', pending).expect(403);
    assert.equal(res.body.code, 'partner_pending');
  });

  it('admin: finds orders, steps in, and keeps delivery partners — support moves visits once given Orders: Edit', async () => {
    await addBoutique();
    const priya = await addCustomer();
    const customer = await login('9876543210', 'customer');
    await request(app).post('/api/me/orders').set('authorization', customer).send(booking(priya.addresses[0]!.id)).expect(201);
    const admin = await adminToken();
    const support = await adminToken('support');

    const found = await request(app).get('/api/admin/orders?search=98765').set('authorization', admin).expect(200);
    assert.equal(found.body.data[0].id, 'MB1045');
    assert.equal(found.body.data[0].customer.phone, '9876543210');
    assert.equal(found.body.data[0].visit.code, 'TV1045');
    const none = await request(app).get('/api/admin/orders?status=delivered').set('authorization', admin).expect(200);
    assert.equal(none.body.meta.total, 0);
    const count = await request(app).get('/api/admin/orders/open-count').set('authorization', admin).expect(200);
    assert.equal(count.body.data.requests, 1);

    // Support's template: orders View. Stepping in is Edit.
    const move = () => request(app).post('/api/admin/orders/MB1045/actions').set('authorization', support).send({ action: 'reschedule', date: inDays(4), time: '10:00 AM' });
    const denied = await move().expect(403);
    assert.equal(denied.body.message, 'You don’t have access to this. Ask a super admin if you need it.');
    // A super admin gives Support "Tailoring orders: Edit": it applies at the next request, no new login.
    const helper = await prisma.adminUser.findFirstOrThrow({ where: { role: 'support' } });
    await request(app).patch(`/api/admin/admins/${helper.id}`).set('authorization', admin).send({ access: { orders: 'edit' } }).expect(200);
    await move().expect(200);

    await request(app).post('/api/admin/orders/MB1045/actions').set('authorization', admin).send({ action: 'accept' }).expect(200);
    await prisma.order.update({ where: { id: 'MB1045' }, data: { status: 'awaitingPayment' } });
    await request(app).post('/api/admin/orders/MB1045/actions').set('authorization', admin).send({ action: 'advancePaid', via: 'Cash at shop' }).expect(200);
    const customers = await request(app).get('/api/admin/customers').set('authorization', admin).expect(200);
    assert.equal(customers.body.data[0].tailoringOrders, 1);
    assert.equal(customers.body.data[0].paidOnline, 640);
    const cancelled = await request(app).post('/api/admin/orders/MB1045/actions').set('authorization', admin).send({ action: 'cancel', reason: 'Boutique closed for a month' }).expect(200);
    assert.equal(cancelled.body.data.status, 'cancelled');
    assert.equal(cancelled.body.data.refunded, 640);
    assert.equal(cancelled.body.message, 'MB1045 cancelled · ₹640 will be refunded.');
    const log = await prisma.activityLog.findFirst({ where: { action: 'order.cancel' } });
    assert.ok(log);

    const added = await request(app).post('/api/admin/delivery-agents').set('authorization', admin).send({ name: 'Ramesh', phone: '97000 11223', area: 'Jubilee Hills', vehicle: 'Bike · TS09' }).expect(201);
    assert.equal(added.body.message, 'Ramesh added as a delivery partner.');
    const taken = await request(app).post('/api/admin/delivery-agents').set('authorization', admin).send({ name: 'Ram', phone: '9700011223', area: 'Ameerpet', vehicle: 'Bike' }).expect(409);
    assert.equal(taken.body.message, 'This number already belongs to another delivery partner.');
    const off = await request(app).patch(`/api/admin/delivery-agents/${added.body.data.id}`).set('authorization', admin).send({ active: false }).expect(200);
    assert.equal(off.body.data.active, false);
    const list = await request(app).get('/api/admin/delivery-agents?active=no').set('authorization', support).expect(200);
    assert.equal(list.body.meta.total, 1);
  });
});

const signed = (event: unknown) => {
  const body = JSON.stringify(event);
  return { body, signature: createHmac('sha256', TEST_WEBHOOK_SECRET).update(body).digest('hex') };
};
const webhook = (event: unknown, signature?: string) => {
  const s = signed(event);
  return request(app).post('/api/payments/razorpay/webhook').set('content-type', 'application/json').set('x-razorpay-signature', signature ?? s.signature).send(s.body);
};

describe('Phase 5: payments', { skip }, () => {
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

  /** MB1045 measured (₹1,600 bill: ₹640 advance, ₹960 balance), waiting for the advance. */
  async function measuredOrder() {
    await addBoutique();
    const priya = await addCustomer();
    const customer = await login('9876543210', 'customer');
    await request(app).post('/api/me/orders').set('authorization', customer).send(booking(priya.addresses[0]!.id)).expect(201);
    await prisma.order.update({ where: { id: 'MB1045' }, data: { status: 'awaitingPayment', billFinal: true } });
    return customer;
  }

  it('checkout: a Razorpay order for the advance, the signature checked, safe to send twice', async () => {
    const customer = await measuredOrder();
    const first = await request(app).post('/api/me/orders/MB1045/checkout').set('authorization', customer).send({ part: 'advance' }).expect(200);
    const c = first.body.data;
    assert.equal(c.gateway, 'test');
    assert.equal(c.amount, 640);
    assert.equal(c.amountPaise, 64000);
    assert.equal(c.description, 'Advance for order #MB1045');
    assert.equal(c.prefill.contact, '+919876543210');
    assert.match(c.gatewayOrderId, /^order_test_/);
    // Opening it again reuses the same Razorpay order.
    const again = await request(app).post('/api/me/orders/MB1045/checkout').set('authorization', customer).send({ part: 'advance' }).expect(200);
    assert.equal(again.body.data.gatewayOrderId, c.gatewayOrderId);
    // Not due yet.
    const early = await request(app).post('/api/me/orders/MB1045/checkout').set('authorization', customer).send({ part: 'balance' }).expect(409);
    assert.equal(early.body.message, 'There’s nothing to pay on this order right now.');

    const forged = await request(app).post('/api/me/orders/MB1045/checkout/verify').set('authorization', customer).send({ ...testCheckoutResult(c), signature: 'nope' }).expect(400);
    assert.equal(forged.body.code, 'payment_not_verified');
    const result = testCheckoutResult(c, 'PhonePe');
    const paid = await request(app).post('/api/me/orders/MB1045/checkout/verify').set('authorization', customer).send(result).expect(200);
    assert.equal(paid.body.data.status, 'fabricCollected');
    assert.equal(paid.body.data.advancePayment.method, 'PhonePe');
    assert.equal(paid.body.message, 'Advance ₹640 paid · stitching starts now.');
    assert.equal(paid.body.data.payments.length, 1);
    assert.equal(paid.body.data.payments[0].status, 'paid');
    // The app retries after a timeout: nothing changes twice.
    await request(app).post('/api/me/orders/MB1045/checkout/verify').set('authorization', customer).send(result).expect(200);
    assert.equal(await prisma.orderEvent.count({ where: { orderId: 'MB1045', status: 'fabricCollected' } }), 1);
    // The webhook for the same payment changes nothing either.
    await webhook({ event: 'payment.captured', payload: { payment: { entity: { id: result.gatewayPaymentId, order_id: c.gatewayOrderId, status: 'captured', method: 'upi', amount: 64000 } } } }).expect(200);
    assert.equal((await prisma.payment.findFirstOrThrow({ where: { orderId: 'MB1045' } })).method, 'PhonePe');
    // The boutique never sees the payment records.
    const partner = await login('9555000111', 'partner');
    const seen = await request(app).get('/api/partner/orders/MB1045').set('authorization', partner).expect(200);
    assert.equal(seen.body.data.payments, undefined);
    assert.equal(seen.body.data.advancePayment.method, 'PhonePe');
  });

  it('webhook: the final word when the app closes before it could confirm; bad signatures refused', async () => {
    const customer = await measuredOrder();
    const c = (await request(app).post('/api/me/orders/MB1045/checkout').set('authorization', customer).send({ part: 'advance' }).expect(200)).body.data;
    const event = { event: 'payment.captured', payload: { payment: { entity: { id: 'pay_live123456', order_id: c.gatewayOrderId, status: 'captured', method: 'card', amount: 64000 } } } };
    const bad = await webhook(event, 'f'.repeat(64)).expect(400);
    assert.equal(bad.body.code, 'bad_signature');
    await webhook(event).expect(200);
    const order = await prisma.order.findUniqueOrThrow({ where: { id: 'MB1045' } });
    assert.equal(order.status, 'fabricCollected');
    assert.equal(order.advanceMethod, 'Card');
    const timeline = await prisma.orderEvent.findFirstOrThrow({ where: { orderId: 'MB1045', status: 'fabricCollected' } });
    assert.equal(timeline.by, 'system');

    // A failed try is marked; a later try works.
    await prisma.order.update({ where: { id: 'MB1045' }, data: { status: 'outForDelivery' } });
    const b = (await request(app).post('/api/me/orders/MB1045/checkout').set('authorization', customer).send({ part: 'balance' }).expect(200)).body.data;
    assert.equal(b.amount, 960);
    await webhook({ event: 'payment.failed', payload: { payment: { entity: { id: 'pay_fail123456', order_id: b.gatewayOrderId, status: 'failed', method: 'upi', amount: 96000, error_description: 'Payment declined by bank' } } } }).expect(200);
    const failed = await prisma.payment.findUniqueOrThrow({ where: { gatewayOrderId: b.gatewayOrderId } });
    assert.equal(failed.status, 'failed');
    assert.equal(failed.failureReason, 'Payment declined by bank');
    const retry = await payOnline(customer, 'MB1045', 'balance', 'Card');
    assert.equal(retry.status, 200);
    assert.equal(retry.body.data.balancePayment.method, 'online');
    // Unknown events are fine.
    await webhook({ event: 'invoice.paid', payload: {} }).expect(200);
  });

  it('a payment that lands after the admin cancelled is refunded by itself', async () => {
    const customer = await measuredOrder();
    const c = (await request(app).post('/api/me/orders/MB1045/checkout').set('authorization', customer).send({ part: 'advance' }).expect(200)).body.data;
    const admin = await adminToken();
    await request(app).post('/api/admin/orders/MB1045/actions').set('authorization', admin).send({ action: 'cancel', reason: 'Boutique closed' }).expect(200);
    const late = await request(app).post('/api/me/orders/MB1045/checkout/verify').set('authorization', customer).send(testCheckoutResult(c)).expect(200);
    assert.equal(late.body.message, 'MB1045 was cancelled while you paid · your payment will be refunded.');
    assert.equal(late.body.data.status, 'cancelled');
    assert.equal(late.body.data.refunded, 640);
    const refund = await prisma.refund.findFirstOrThrow({ where: { orderId: 'MB1045' } });
    assert.equal(refund.status, 'processed');
  });

  it('admin: payments list and summary, refunds with limits, cancelling refunds what was paid; support can’t refund', async () => {
    const customer = await measuredOrder();
    await payOnline(customer, 'MB1045', 'advance');
    const admin = await adminToken();
    const support = await adminToken('support');
    const manager = await adminToken('manager');

    const list = await request(app).get('/api/admin/payments?search=priya').set('authorization', support).expect(200);
    assert.equal(list.body.meta.total, 1);
    const p = list.body.data[0];
    assert.equal(p.orderId, 'MB1045');
    assert.equal(p.customer.name, 'Priya Sharma');
    assert.equal(p.boutique.name, 'Sri Vani Boutique');
    assert.equal(p.method, 'PhonePe');
    const cashOnly = await request(app).get('/api/admin/payments?method=cash').set('authorization', admin).expect(200);
    assert.equal(cashOnly.body.meta.total, 0);

    const denied = await request(app).post(`/api/admin/payments/${p.id}/refund`).set('authorization', support).send({ amount: 100, reason: 'Goodwill' }).expect(403);
    assert.ok(denied.body.message);
    await request(app).post(`/api/admin/payments/${p.id}/refund`).set('authorization', manager).send({ amount: 100, reason: 'Goodwill' }).expect(403);
    const tooMuch = await request(app).post(`/api/admin/payments/${p.id}/refund`).set('authorization', admin).send({ amount: 700, reason: 'Goodwill' }).expect(400);
    assert.equal(tooMuch.body.message, 'Only ₹640 of this payment can still be refunded.');
    const part = await request(app).post(`/api/admin/payments/${p.id}/refund`).set('authorization', admin).send({ amount: 100, reason: 'Late visit' }).expect(200);
    assert.equal(part.body.message, '₹100 refunded.');
    assert.equal(part.body.data.refunded, 100);
    assert.equal(part.body.data.refunds[0].status, 'processed');

    const summary = await request(app).get('/api/admin/payments/summary').set('authorization', admin).expect(200);
    assert.equal(summary.body.data.gateway, 'test');
    assert.equal(summary.body.data.online, 640);
    assert.equal(summary.body.data.refunded, 100);

    // Cancelling gives back the rest by default.
    const cancelled = await request(app).post('/api/admin/orders/MB1045/actions').set('authorization', admin).send({ action: 'cancel', reason: 'Customer moved away' }).expect(200);
    assert.equal(cancelled.body.message, 'MB1045 cancelled · ₹540 will be refunded.');
    assert.equal(cancelled.body.data.refunded, 640);
    assert.equal(cancelled.body.data.payments[0].refunds.length, 2);
    const log = await prisma.activityLog.findFirst({ where: { action: 'payment.refund' } });
    assert.ok(log);

    // A Razorpay payment can't be refunded while Razorpay is off: refused, nothing held back.
    await prisma.payment.update({ where: { id: p.id }, data: { gateway: 'razorpay', refunded: 0 } });
    const off = await request(app).post(`/api/admin/payments/${p.id}/refund`).set('authorization', admin).send({ amount: 50, reason: 'Testing' }).expect(503);
    assert.equal(off.body.message, 'Payments aren’t available right now. Please try again in a minute.');
    assert.equal((await prisma.payment.findUniqueOrThrow({ where: { id: p.id } })).refunded, 0);
  });

  it('deposit: the boutique pays its security deposit in the app and can take orders again; the admin can refund it', async () => {
    await addBoutique({ freeBookingsLeft: 0, depositStatus: 'due' });
    const priya = await addCustomer();
    const customer = await login('9876543210', 'customer');
    await request(app).post('/api/me/orders').set('authorization', customer).send(booking(priya.addresses[0]!.id)).expect(201);
    const partner = await login('9555000111', 'partner');
    const blocked = await request(app).post('/api/partner/orders/MB1045/accept').set('authorization', partner).expect(403);
    assert.equal(blocked.body.code, 'deposit_due');

    const c = (await request(app).post('/api/partner/deposit/checkout').set('authorization', partner).send({}).expect(200)).body.data;
    assert.equal(c.amount, 2000);
    assert.equal(c.description, 'Security deposit');
    assert.equal(c.prefill.contact, '+919555000111');
    // A customer can't finish someone else's deposit through her order.
    await request(app).post('/api/me/orders/MB1045/checkout/verify').set('authorization', customer).send(testCheckoutResult(c)).expect(404);
    const paid = await request(app).post('/api/partner/deposit/checkout/verify').set('authorization', partner).send(testCheckoutResult(c, 'UPI')).expect(200);
    assert.equal(paid.body.message, 'Security deposit ₹2,000 paid · you can take new orders again.');
    assert.equal(paid.body.data.boutique.deposit.status, 'paid');
    assert.equal(paid.body.data.boutique.deposit.method, 'razorpay');
    const again = await request(app).post('/api/partner/deposit/checkout').set('authorization', partner).send({}).expect(400);
    assert.equal(again.body.message, 'Your security deposit isn’t due right now.');
    await request(app).post('/api/partner/orders/MB1045/accept').set('authorization', partner).expect(200);

    // The admin sees it under the boutique, and refunding all of it marks the deposit refunded.
    const admin = await adminToken();
    const list = await request(app).get('/api/admin/payments?part=deposit').set('authorization', admin).expect(200);
    assert.equal(list.body.meta.total, 1);
    const d = list.body.data[0];
    assert.equal(d.orderId, null);
    assert.equal(d.boutique.name, 'Sri Vani Boutique');
    assert.equal(d.customer, undefined);
    await request(app).post(`/api/admin/payments/${d.id}/refund`).set('authorization', admin).send({ amount: 2000, reason: 'Boutique left the platform' }).expect(200);
    const b = await prisma.boutique.findUniqueOrThrow({ where: { id: 'sri-vani' } });
    assert.equal(b.depositStatus, 'refunded');
  });

  it('deposit: a payment that lands after the admin already marked it paid is refunded', async () => {
    await addBoutique({ freeBookingsLeft: 0, depositStatus: 'due' });
    const partner = await login('9555000111', 'partner');
    const c = (await request(app).post('/api/partner/deposit/checkout').set('authorization', partner).send({}).expect(200)).body.data;
    await prisma.boutique.update({ where: { id: 'sri-vani' }, data: { depositStatus: 'paid', depositMethod: 'bank' } });
    const late = await request(app).post('/api/partner/deposit/checkout/verify').set('authorization', partner).send(testCheckoutResult(c)).expect(200);
    assert.equal(late.body.message, 'Your deposit was already settled · this payment will be refunded.');
    const p = await prisma.payment.findFirstOrThrow({ where: { part: 'deposit' } });
    assert.equal(p.refunded, 2000);
    assert.equal((await prisma.boutique.findUniqueOrThrow({ where: { id: 'sri-vani' } })).depositMethod, 'bank');
  });

  it('cash at the door becomes a payment record on delivery', async () => {
    const customer = await measuredOrder();
    await payOnline(customer, 'MB1045', 'advance');
    await prisma.order.update({ where: { id: 'MB1045' }, data: { status: 'outForDelivery' } });
    await request(app).post('/api/me/orders/MB1045/pay').set('authorization', customer).send({ part: 'balance', method: 'cash' }).expect(200);
    await request(app).post('/api/me/orders/MB1045/confirm-delivery').set('authorization', customer).send({}).expect(200);
    const cash = await prisma.payment.findFirstOrThrow({ where: { orderId: 'MB1045', part: 'balance' } });
    assert.equal(cash.gateway, 'cash');
    assert.equal(cash.amount, 960);
    assert.equal(cash.status, 'paid');
  });
});

describe('Phase 6: wallets and withdrawals', { skip }, () => {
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

  /** MB1045 booked, accepted and out for delivery with the advance paid (₹1,600 bill: ₹960 balance). */
  async function outForDelivery() {
    await addBoutique();
    const priya = await addCustomer();
    const customer = await login('9876543210', 'customer');
    const partner = await login('9555000111', 'partner');
    await request(app).post('/api/me/orders').set('authorization', customer).send(booking(priya.addresses[0]!.id)).expect(201);
    await prisma.order.update({ where: { id: 'MB1045' }, data: { status: 'outForDelivery', billFinal: true, advancePaidAt: new Date(), advanceMethod: 'UPI', handoverBy: 'self', handoverAt: new Date() } });
    return { customer, partner };
  }

  it('delivery puts the earning in the wallet (online balance) and the Money screen shows it', async () => {
    const { customer, partner } = await outForDelivery();
    await payOnline(customer, 'MB1045', 'balance').then(r => assert.equal(r.status, 200));
    await request(app).post('/api/me/orders/MB1045/confirm-delivery').set('authorization', customer).send({}).expect(200);
    const o = await prisma.order.findUniqueOrThrow({ where: { id: 'MB1045' } });
    assert.ok(o.partnerEarning > 0);

    const wallet = (await request(app).get('/api/partner/wallet').set('authorization', partner).expect(200)).body.data;
    assert.equal(wallet.balance, o.partnerEarning);
    assert.deepEqual(wallet.today, { earnings: o.partnerEarning, orders: 1 });
    assert.deepEqual(wallet.month, { earnings: o.partnerEarning, commission: o.commission, orders: 1 });
    assert.equal(wallet.months.length, 6);
    assert.equal(wallet.withdrawalsPerWeek, 2);
    assert.equal(wallet.bank, null);

    const entries = await request(app).get('/api/partner/wallet/entries').set('authorization', partner).expect(200);
    assert.equal(entries.body.meta.total, 1);
    const [e] = entries.body.data;
    assert.equal(e.kind, 'earning');
    assert.equal(e.amount, o.partnerEarning);
    assert.equal(e.balanceAfter, o.partnerEarning);
    assert.deepEqual(e.order, { id: 'MB1045', title: 'Blouse × 2', customer: 'Priya Sharma', orderValue: o.partnerEarning + o.commission, commission: o.commission, cashKept: 0 });

    // The commission report and the Money cards.
    const admin = await adminToken();
    const report = await request(app).get('/api/admin/money/commission').set('authorization', admin).expect(200);
    assert.equal(report.body.data[0].orderId, 'MB1045');
    assert.equal(report.body.data[0].walletCredit, o.partnerEarning);
    const summary = (await request(app).get('/api/admin/money/summary').set('authorization', admin).expect(200)).body.data;
    assert.equal(summary.commission, o.commission);
    assert.equal(summary.wallets, o.partnerEarning);
  });

  it('a cash balance the boutique kept is taken off its earning', async () => {
    const { customer, partner } = await outForDelivery();
    await request(app).post('/api/me/orders/MB1045/pay').set('authorization', customer).send({ part: 'balance', method: 'cash' }).expect(200);
    await request(app).post('/api/me/orders/MB1045/confirm-delivery').set('authorization', customer).send({}).expect(200);
    const o = await prisma.order.findUniqueOrThrow({ where: { id: 'MB1045' } });
    const wallet = (await request(app).get('/api/partner/wallet').set('authorization', partner).expect(200)).body.data;
    assert.equal(wallet.balance, o.partnerEarning - o.balance);
    const [e] = (await request(app).get('/api/partner/wallet/entries').set('authorization', partner).expect(200)).body.data;
    assert.equal(e.order.cashKept, o.balance);
  });

  it('withdrawals: a bank account first, the money leaves at once, the weekly limit; the admin pays or rejects', async () => {
    await addBoutique();
    const partner = await login('9555000111', 'partner');
    const admin = await adminToken();
    const support = await adminToken('support');

    // The admin adds ₹5,000 (only money managers can).
    await request(app).post('/api/admin/wallets/sri-vani/adjust').set('authorization', support).send({ amount: 5000, note: 'Opening balance' }).expect(403);
    const added = await request(app).post('/api/admin/wallets/sri-vani/adjust').set('authorization', admin).send({ amount: 5000, note: 'Opening balance' }).expect(200);
    assert.equal(added.body.data.balance, 5000);
    assert.equal(added.body.message, 'Sri Vani Boutique’s wallet +₹5,000 · balance ₹5,000.');

    const noBank = await request(app).post('/api/partner/wallet/withdraw').set('authorization', partner).send({}).expect(400);
    assert.equal(noBank.body.code, 'bank_missing');
    const badBank = await request(app).put('/api/partner/bank').set('authorization', partner).send({ holder: 'Lakshmi Devi', name: 'HDFC Bank', account: '12', ifsc: 'HDFC1234' }).expect(422);
    assert.equal(badBank.body.fields.account, 'Enter the account number (9–18 digits).');
    assert.equal(badBank.body.fields.ifsc, 'Enter the IFSC like HDFC0001234.');
    const bank = await request(app).put('/api/partner/bank').set('authorization', partner).send({ holder: 'Lakshmi Devi', name: 'HDFC Bank', account: '5010 0234 5644 17', ifsc: 'hdfc0001234' }).expect(200);
    assert.deepEqual(bank.body.data, { holder: 'Lakshmi Devi', name: 'HDFC Bank', account: '50100234564417', ifsc: 'HDFC0001234' });

    const first = await request(app).post('/api/partner/wallet/withdraw').set('authorization', partner).send({ amount: 2000 }).expect(200);
    assert.equal(first.body.data.withdrawal.id, 'WD1001');
    assert.equal(first.body.data.withdrawal.status, 'requested');
    assert.equal(first.body.data.wallet.balance, 3000);
    assert.equal(first.body.data.wallet.processing, 2000);
    assert.equal(first.body.message, 'Withdrawal of ₹2,000 requested · reaches HDFC ··4417 in 1–2 working days.');
    const tooMuch = await request(app).post('/api/partner/wallet/withdraw').set('authorization', partner).send({ amount: 9000 }).expect(400);
    assert.equal(tooMuch.body.message, 'You can withdraw up to ₹3,000.');
    const second = await request(app).post('/api/partner/wallet/withdraw').set('authorization', partner).send({}).expect(200);
    assert.equal(second.body.data.withdrawal.amount, 3000);
    assert.equal(second.body.data.wallet.balance, 0);
    assert.equal((await request(app).post('/api/partner/wallet/withdraw').set('authorization', partner).send({}).expect(400)).body.code, 'wallet_empty');
    await request(app).post('/api/admin/wallets/sri-vani/adjust').set('authorization', admin).send({ amount: 100, note: 'Bonus' }).expect(200);
    const limit = await request(app).post('/api/partner/wallet/withdraw').set('authorization', partner).send({}).expect(400);
    assert.equal(limit.body.code, 'withdraw_limit');
    assert.match(limit.body.message, /^You can withdraw 2 times a week · next from Mon, /);

    // Rejected: the money is back, and it no longer counts this week.
    await request(app).post('/api/admin/withdrawals/WD1002/reject').set('authorization', support).send({ reason: 'Account name mismatch' }).expect(403);
    const rejected = await request(app).post('/api/admin/withdrawals/WD1002/reject').set('authorization', admin).send({ reason: 'Account name mismatch' }).expect(200);
    assert.equal(rejected.body.message, 'WD1002 rejected · ₹3,000 is back in the boutique’s wallet.');
    const third = await request(app).post('/api/partner/wallet/withdraw').set('authorization', partner).send({}).expect(200);
    assert.equal(third.body.data.withdrawal.amount, 3100);

    const paid = await request(app).post('/api/admin/withdrawals/WD1001/pay').set('authorization', admin).send({ reference: 'UTR123456789' }).expect(200);
    assert.equal(paid.body.data.status, 'paid');
    assert.equal(paid.body.message, 'WD1001 paid · ₹2,000 sent to Sri Vani Boutique.');
    assert.equal((await request(app).post('/api/admin/withdrawals/WD1001/pay').set('authorization', admin).send({ reference: 'UTR123456789' }).expect(409)).body.code, 'withdrawal_settled');
    await request(app).post('/api/admin/withdrawals/WD1003/pay').set('authorization', admin).send({ reference: '12' }).expect(422);

    const toPay = await request(app).get('/api/admin/withdrawals?status=requested').set('authorization', support).expect(200);
    assert.deepEqual(toPay.body.data.map((w: { id: string }) => w.id), ['WD1003']);
    assert.equal(toPay.body.data[0].bank.account, '50100234564417');
    const all = await request(app).get('/api/admin/withdrawals').set('authorization', support).expect(200);
    assert.deepEqual(all.body.data.map((w: { id: string }) => w.id), ['WD1003', 'WD1001', 'WD1002']);

    const wallets = await request(app).get('/api/admin/wallets').set('authorization', support).expect(200);
    assert.deepEqual(wallets.body.data[0], {
      boutique: { id: 'sri-vani', name: 'Sri Vani Boutique', ownerName: 'Lakshmi Devi', area: 'Jubilee Hills' },
      balance: 0,
      withdrawalsThisWeek: 2,
      processing: 3100,
      bank: { holder: 'Lakshmi Devi', name: 'HDFC Bank', account: '50100234564417', ifsc: 'HDFC0001234' },
    });
    const summary = (await request(app).get('/api/admin/money/summary').set('authorization', support).expect(200)).body.data;
    assert.equal(summary.withdrawalsToPay, 3100);
    assert.equal(summary.paidOut, 2000);

    // The partner's history, newest first: every move with the balance after it.
    const history = (await request(app).get('/api/partner/wallet/entries').set('authorization', partner).expect(200)).body.data;
    assert.deepEqual(
      history.map((e: { kind: string; amount: number; balanceAfter: number }) => [e.kind, e.amount, e.balanceAfter]),
      [['withdrawal', -3100, 0], ['withdrawalReturned', 3000, 3100], ['adjustment', 100, 100], ['withdrawal', -3000, 0], ['withdrawal', -2000, 3000], ['adjustment', 5000, 5000]],
    );
    assert.deepEqual(history[1].withdrawal, { id: 'WD1002', status: 'rejected', reference: null, rejectReason: 'Account name mismatch' });
    // The admin sees the bank on the boutique too.
    const b = (await request(app).get('/api/admin/boutiques/sri-vani').set('authorization', support).expect(200)).body.data;
    assert.equal(b.bank.ifsc, 'HDFC0001234');
    assert.equal(b.walletBalance, 0);
  });

  it('the admin can take the security deposit from the wallet (and refund it back into it)', async () => {
    await addBoutique({ freeBookingsLeft: 0, depositStatus: 'due' });
    const admin = await adminToken();
    await request(app).post('/api/admin/wallets/sri-vani/adjust').set('authorization', admin).send({ amount: 1500, note: 'Earnings' }).expect(200);
    const low = await request(app).post('/api/admin/boutiques/sri-vani/deposit').set('authorization', admin).send({ action: 'paid', method: 'wallet' }).expect(400);
    assert.equal(low.body.message, 'The wallet has only ₹1,500; the deposit is ₹2,000.');
    await request(app).post('/api/admin/wallets/sri-vani/adjust').set('authorization', admin).send({ amount: 1000, note: 'Earnings' }).expect(200);
    const paid = await request(app).post('/api/admin/boutiques/sri-vani/deposit').set('authorization', admin).send({ action: 'paid', method: 'wallet' }).expect(200);
    assert.equal(paid.body.data.deposit.status, 'paid');
    assert.equal(paid.body.data.walletBalance, 500);
    const refunded = await request(app).post('/api/admin/boutiques/sri-vani/deposit').set('authorization', admin).send({ action: 'refunded', method: 'wallet' }).expect(200);
    assert.equal(refunded.body.data.walletBalance, 2500);
    const kinds = await prisma.walletEntry.findMany({ where: { kind: 'deposit' }, orderBy: { createdAt: 'asc' }, select: { amount: true } });
    assert.deepEqual(kinds.map(k => k.amount), [-2000, 2000]);
  });
});
