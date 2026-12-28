import { hasTestDb } from '../helpers/env.js';
import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import sharp from 'sharp';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { testCheckoutResult } from '../../src/contract/index.js';
import { prisma } from '../../src/db/prisma.js';
import { hashPassword } from '../../src/lib/crypto.js';
import { saveSettings } from '../../src/services/settings.js';
import { afterResponseSettled } from '../../src/services/afterResponse.js';
import { clearTables, migrateTestDatabase } from '../helpers/db.js';

/** Phase 7 against a real MySQL database: dresses, the shop, dress orders, packing, delivery and wallets. */
const app = createApp();
const skip = hasTestDb ? false : 'set TEST_DATABASE_URL in .env to run the database tests';

const tinyPng = () => sharp({ create: { width: 40, height: 30, channels: 3, background: '#C2187E' } }).png().toBuffer();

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

/** An approved boutique and its partner's login. */
async function addBoutique(id: string, phone: string, dressCommissionPct: number | null = null) {
  const partner = await prisma.partnerAccount.create({ data: { phone: `+91${phone}`, name: 'Owner', status: 'active' } });
  await prisma.boutique.create({
    data: { id, code: `TLR${phone.slice(-4)}`, partnerId: partner.id, name: id === 'sri-vani' ? 'Sri Vani Boutique' : 'Manju Fashion Hub', ownerName: 'Owner', address: 'Road No. 10', area: 'Jubilee Hills', tags: [], closedOn: [], online: true, approvedAt: new Date('2026-01-01'), dressCommissionPct },
  });
  return login(phone, 'partner');
}

async function addCustomer() {
  const c = await prisma.customer.create({
    data: { phone: '+919876543210', name: 'Priya Sharma', area: 'Jubilee Hills', addresses: { create: { label: 'Home', flat: 'Flat 302', line1: 'Pearl Plaza, Road No. 36', area: 'Jubilee Hills', city: 'Hyderabad', pincode: '500033', isDefault: true } } },
    include: { addresses: true },
  });
  return { token: await login('9876543210', 'customer'), addressId: c.addresses[0]!.id };
}

/** A dress added in the partner app: upload the photo first, then the dress lists its id. */
async function addDress(token: string, body: Record<string, unknown> = {}) {
  const photo = await request(app).post('/api/uploads').set('authorization', token).field('purpose', 'dress-photo').attach('file', await tinyPng(), { filename: 'kurti.png', contentType: 'image/png' }).expect(201);
  return request(app)
    .post('/api/partner/dresses')
    .set('authorization', token)
    .send({ name: 'Pink Embroidered Kurti', categoryId: 'kurtis', vendorPrice: 600, sizes: ['M', 'S'], stock: 3, fabric: 'Cotton silk', photos: [photo.body.data.id], ...body });
}

/** Buys in test mode the way the apps do: make the order from the bag, then send back the test result. */
async function buy(token: string, addressId: string, lines: { dressId: string; size: string; qty: number }[]) {
  const made = await request(app).post('/api/me/dress-orders').set('authorization', token).send({ lines, addressId });
  if (made.status !== 201) return { made, paid: null };
  const paid = await request(app).post(`/api/me/dress-orders/${made.body.data.order.id}/checkout/verify`).set('authorization', token).send(testCheckoutResult(made.body.data.checkout, 'PhonePe'));
  return { made, paid };
}

describe('Phase 7: ready-made dresses', { skip }, () => {
  before(() => migrateTestDatabase());
  beforeEach(() => clearTables());
  after(async () => {
    await clearTables();
    await prisma.$disconnect();
  });

  it('a partner adds a dress with a photo; customers see it with the commission on top; edits, hide and remove', async () => {
    const partner = await addBoutique('sri-vani', '9555000111');
    const res = await addDress(partner);
    assert.equal(res.status, 201, JSON.stringify(res.body));
    assert.equal(res.body.message, 'Pink Embroidered Kurti added · customers can buy it now.');
    const d = res.body.data;
    assert.equal(d.id, 'pink-embroidered-kurti');
    assert.equal(d.vendorPrice, 600);
    assert.equal(d.price, 690); // ₹600 + 15%
    assert.equal(d.mrp, 690); // no MRP: no discount shown
    assert.deepEqual(d.sizes, ['S', 'M']);
    assert.equal(d.status, 'live');
    assert.match(d.photos[0], /\/uploads\/dress-photo\//);

    // Customers: no login, the customer price, never the boutique's price.
    const shop = await request(app).get('/api/dresses').expect(200);
    assert.equal(shop.body.meta.total, 1);
    assert.equal(shop.body.data[0].price, 690);
    assert.equal(shop.body.data[0].vendorPrice, undefined);
    assert.equal(shop.body.data[0].boutique.name, 'Sri Vani Boutique');
    assert.equal((await request(app).get('/api/dresses?categoryId=lehengas').expect(200)).body.meta.total, 0);
    assert.equal((await request(app).get('/api/dresses?search=kurti&sizes=M').expect(200)).body.meta.total, 1);
    assert.equal((await request(app).get('/api/dresses?maxPrice=600').expect(200)).body.meta.total, 0);

    // Checks with friendly messages.
    const noPhoto = await request(app).post('/api/partner/dresses').set('authorization', partner).send({ name: 'Blue Gown', categoryId: 'gowns', vendorPrice: 900, sizes: ['M'], stock: 1, photos: [] }).expect(422);
    assert.equal(noPhoto.body.fields.photos, 'Add at least one photo of the dress.');
    const lowMrp = await addDress(partner, { name: 'Green Kurti', mrp: 650 });
    assert.equal(lowMrp.status, 422);
    assert.equal(lowMrp.body.fields.mrp, 'MRP can’t be less than what customers pay (₹690).');

    // The admin's commission for this boutique changes the customer price at once.
    const admin = await adminToken();
    await request(app).patch('/api/admin/boutiques/sri-vani').set('authorization', admin).send({ dressCommissionPct: 20 }).expect(200);
    assert.equal((await request(app).get(`/api/dresses/${d.id}`).expect(200)).body.data.price, 720);

    const hidden = await request(app).patch(`/api/partner/dresses/${d.id}`).set('authorization', partner).send({ live: false }).expect(200);
    assert.equal(hidden.body.message, 'Pink Embroidered Kurti is hidden from customers.');
    assert.equal(hidden.body.data.status, 'hidden');
    await request(app).get(`/api/dresses/${d.id}`).expect(404);
    const edited = await request(app).patch(`/api/partner/dresses/${d.id}`).set('authorization', partner).send({ stock: 0, live: true, mrp: 1599 }).expect(200);
    assert.equal(edited.body.data.mrp, 1599);
    assert.equal((await request(app).get('/api/partner/dresses?status=soldOut').set('authorization', partner).expect(200)).body.meta.total, 1);

    // Another boutique can't touch it.
    const other = await addBoutique('manju-fashion-hub', '9555000222');
    await request(app).patch(`/api/partner/dresses/${d.id}`).set('authorization', other).send({ stock: 9 }).expect(404);

    const removed = await request(app).delete(`/api/partner/dresses/${d.id}`).set('authorization', partner).expect(200);
    assert.equal(removed.body.message, 'Pink Embroidered Kurti removed.');
    assert.equal(await prisma.upload.count({ where: { url: d.photos[0] } }), 0); // its photo went with it
  });

  it('with dress approval on, a new dress waits for the admin; approve and reject', async () => {
    const partner = await addBoutique('sri-vani', '9555000111');
    await saveSettings({ dressApproval: true });
    const res = await addDress(partner);
    assert.equal(res.body.message, 'Pink Embroidered Kurti added · it shows in the shop once our team approves it.');
    assert.equal(res.body.data.status, 'pending');
    assert.equal((await request(app).get('/api/dresses').expect(200)).body.meta.total, 0);

    const admin = await adminToken();
    const counts = await request(app).get('/api/admin/dresses/counts').set('authorization', admin).expect(200);
    assert.deepEqual(counts.body.data, { pending: 1, toPack: 0, toPickUp: 0 });
    const rejected = await request(app).post(`/api/admin/dresses/${res.body.data.id}/reject`).set('authorization', admin).send({ reason: 'Photo is blurry' }).expect(200);
    assert.equal(rejected.body.data.rejectReason, 'Photo is blurry');
    // Changed by the partner: back for approval.
    const again = await request(app).patch(`/api/partner/dresses/${res.body.data.id}`).set('authorization', partner).send({ fabric: 'Silk' }).expect(200);
    assert.equal(again.body.data.status, 'pending');
    const approved = await request(app).post(`/api/admin/dresses/${res.body.data.id}/approve`).set('authorization', admin).expect(200);
    assert.equal(approved.body.message, 'Pink Embroidered Kurti approved · customers can buy it now.');
    assert.equal((await request(app).get('/api/dresses').expect(200)).body.meta.total, 1);

    // Support can look, not change.
    const support = await adminToken('support');
    await request(app).get('/api/admin/dresses').set('authorization', support).expect(200);
    await request(app).patch(`/api/admin/dresses/${res.body.data.id}`).set('authorization', support).send({ stock: 1 }).expect(403);
  });

  it('a two-boutique order: pay → each packs → pickup → delivered; wallets, money summary and payments', async () => {
    const sriVani = await addBoutique('sri-vani', '9555000111');
    const manju = await addBoutique('manju-fashion-hub', '9555000222', 10);
    const kurti = (await addDress(sriVani)).body.data;
    const suit = (await addDress(manju, { name: 'Green Salwar Suit', categoryId: 'salwar-suits', vendorPrice: 1000, stock: 2 })).body.data;
    assert.equal(suit.price, 1100); // Manju's 10%
    const { token, addressId } = await addCustomer();

    // Too many, a size it doesn't come in, and nothing in the bag.
    const tooMany = await request(app).post('/api/me/dress-orders').set('authorization', token).send({ addressId, lines: [{ dressId: suit.id, size: 'M', qty: 3 }] }).expect(400);
    assert.equal(tooMany.body.message, 'Only 2 pieces of Green Salwar Suit left · lower the quantity.');
    const badSize = await request(app).post('/api/me/dress-orders').set('authorization', token).send({ addressId, lines: [{ dressId: kurti.id, size: 'XXL', qty: 1 }] }).expect(400);
    assert.equal(badSize.body.message, 'Pink Embroidered Kurti isn’t available in XXL any more · choose another size.');
    const empty = await request(app).post('/api/me/dress-orders').set('authorization', token).send({ addressId, lines: [] }).expect(422);
    assert.equal(empty.body.fields.lines, 'Your bag is empty.');

    const { made, paid } = await buy(token, addressId, [
      { dressId: kurti.id, size: 'M', qty: 2 },
      { dressId: suit.id, size: 'S', qty: 1 },
    ]);
    assert.equal(made.status, 201, JSON.stringify(made.body));
    const id = made.body.data.order.id as string;
    assert.equal(id, 'SO2043');
    assert.equal(made.body.data.order.status, 'unpaid');
    assert.equal(made.body.data.checkout.amount, 690 * 2 + 1100);
    assert.equal(paid!.status, 200, JSON.stringify(paid!.body));
    assert.equal(paid!.body.message, 'Payment successful · Order #SO2043 placed.');
    assert.equal(paid!.body.data.status, 'placed');
    assert.equal(paid!.body.data.paidWith, 'PhonePe');
    assert.equal(paid!.body.data.total, 2480);
    assert.equal(paid!.body.data.lines[0].vendorPrice, undefined); // she never sees the boutique's price
    assert.equal(paid!.body.data.address, 'Home — Flat 302, Pearl Plaza, Road No. 36, Jubilee Hills, Hyderabad 500033');
    assert.equal((await prisma.dress.findUniqueOrThrow({ where: { id: kurti.id } })).stock, 1);

    // Each boutique sees its own pieces only, and what it earns.
    const sv = await request(app).get('/api/partner/dress-orders?status=topack').set('authorization', sriVani).expect(200);
    assert.equal(sv.body.meta.total, 1);
    assert.equal(sv.body.data[0].lines.length, 1);
    assert.equal(sv.body.data[0].earning, 1200);
    assert.equal(sv.body.data[0].customer.name, 'Priya');
    assert.equal(sv.body.data[0].customer.phone, undefined);

    // The admin can't pick it up before everyone packs, nor without a delivery partner.
    const admin = await adminToken();
    const early = await request(app).post(`/api/admin/dress-orders/${id}/actions`).set('authorization', admin).send({ action: 'pickedUp' }).expect(400);
    assert.equal(early.body.message, 'Every boutique has to pack its part before the pickup.');

    const first = await request(app).post(`/api/partner/dress-orders/${id}/pack`).set('authorization', sriVani).expect(200);
    assert.equal(first.body.message, '#SO2043 packed · we’ll pick it up once the other boutique packs its part.');
    assert.equal(first.body.data.status, 'placed');
    await request(app).post(`/api/partner/dress-orders/${id}/pack`).set('authorization', sriVani).expect(409);
    // She can't cancel once a boutique has packed.
    const cancel = await request(app).post(`/api/me/dress-orders/${id}/cancel`).set('authorization', token).send({}).expect(409);
    assert.equal(cancel.body.message, 'This order is already packed and can’t be cancelled. Please contact us.');
    const second = await request(app).post(`/api/partner/dress-orders/${id}/pack`).set('authorization', manju).expect(200);
    assert.equal(second.body.message, '#SO2043 packed · ready for delivery.');
    assert.equal(second.body.data.status, 'packed');

    // Our delivery partners are off by default: nobody can be assigned.
    const agent = await prisma.deliveryAgent.create({ data: { name: 'Ramesh', phone: '+919700011223', area: 'Jubilee Hills', vehicle: 'Bike' } });
    const off = await request(app).post(`/api/admin/dress-orders/${id}/actions`).set('authorization', admin).send({ action: 'assignAgent', agentId: agent.id }).expect(400);
    assert.equal(off.body.message, 'Delivery partners are switched off. The boutique delivers this order itself.');
    await saveSettings({ deliveryPartners: true });
    const noAgent = await request(app).post(`/api/admin/dress-orders/${id}/actions`).set('authorization', admin).send({ action: 'pickedUp' }).expect(400);
    assert.equal(noAgent.body.message, 'Assign a delivery partner to SO2043 first.');
    await request(app).post(`/api/admin/dress-orders/${id}/actions`).set('authorization', admin).send({ action: 'assignAgent', agentId: agent.id }).expect(200);
    await request(app).post(`/api/admin/dress-orders/${id}/actions`).set('authorization', admin).send({ action: 'pickedUp' }).expect(200);
    const delivered = await request(app).post(`/api/admin/dress-orders/${id}/actions`).set('authorization', admin).send({ action: 'delivered' }).expect(200);
    assert.equal(delivered.body.message, '#SO2043 delivered · ₹2,200 added to the boutiques’ wallets.');
    assert.equal(delivered.body.data.commission, 280);

    // Each boutique's wallet: its own price × qty, with the order in the history.
    assert.equal((await prisma.boutique.findUniqueOrThrow({ where: { id: 'sri-vani' } })).walletBalance, 1200);
    assert.equal((await prisma.boutique.findUniqueOrThrow({ where: { id: 'manju-fashion-hub' } })).walletBalance, 1000);
    const history = await request(app).get('/api/partner/wallet/entries').set('authorization', sriVani).expect(200);
    assert.equal(history.body.data[0].order.id, 'SO2043');
    assert.equal(history.body.data[0].order.title, 'Pink Embroidered Kurti × 2');
    assert.equal(history.body.data[0].order.commission, 180);
    const wallet = await request(app).get('/api/partner/wallet').set('authorization', sriVani).expect(200);
    assert.equal(wallet.body.data.month.earnings, 1200);

    const money = await request(app).get('/api/admin/money/summary').set('authorization', admin).expect(200);
    assert.equal(money.body.data.dressCommission, 280);
    assert.equal(money.body.data.dressOrders, 1);
    const payments = await request(app).get('/api/admin/payments?part=dress').set('authorization', admin).expect(200);
    assert.equal(payments.body.data[0].dressOrderId, 'SO2043');
    assert.equal(payments.body.data[0].customer.name, 'Priya Sharma');
    assert.equal((await request(app).get('/api/me/dress-orders?status=past').set('authorization', token).expect(200)).body.meta.total, 1);

    // Everyone heard about their part, newest first (each boutique only about its own pieces).
    await afterResponseSettled();
    const titles = async (t: string) => (await request(app).get('/api/notifications').set('authorization', t).expect(200)).body.data.map((n: { title: string; body: string }) => `${n.title} | ${n.body}`);
    assert.deepEqual(await titles(token), [
      'Your order is delivered | #SO2043 · enjoy your new dress!',
      'Your order is on the way | #SO2043 · it’s on its way to you.',
      'Your order is packed | #SO2043 · it will be on its way to you soon.',
    ]);
    assert.deepEqual(await titles(sriVani), ['Delivered · #SO2043 | ₹1,200 goes into your wallet.', 'New dress order · #SO2043 | Pink Embroidered Kurti × 2 · pack it for delivery.']);
    assert.deepEqual(await titles(manju), ['Delivered · #SO2043 | ₹1,000 goes into your wallet.', 'New dress order · #SO2043 | Green Salwar Suit · pack it for delivery.']);
  });

  it('cancel before packing refunds and restocks; sold out while paying is refunded by itself', async () => {
    const partner = await addBoutique('sri-vani', '9555000111');
    const kurti = (await addDress(partner, { stock: 1 })).body.data;
    const { token, addressId } = await addCustomer();

    // Two checkouts for the last piece: the second payment finds it sold out.
    const a = await request(app).post('/api/me/dress-orders').set('authorization', token).send({ addressId, lines: [{ dressId: kurti.id, size: 'M', qty: 1 }] }).expect(201);
    const b = await request(app).post('/api/me/dress-orders').set('authorization', token).send({ addressId, lines: [{ dressId: kurti.id, size: 'M', qty: 1 }] }).expect(201);
    // Not on her list or the boutique's until it's paid.
    assert.equal((await request(app).get('/api/me/dress-orders').set('authorization', token).expect(200)).body.meta.total, 0);
    assert.equal((await request(app).get('/api/partner/dress-orders').set('authorization', partner).expect(200)).body.meta.total, 0);
    await request(app).post(`/api/me/dress-orders/${a.body.data.order.id}/checkout/verify`).set('authorization', token).send(testCheckoutResult(a.body.data.checkout)).expect(200);
    const late = await request(app).post(`/api/me/dress-orders/${b.body.data.order.id}/checkout/verify`).set('authorization', token).send(testCheckoutResult(b.body.data.checkout)).expect(200);
    assert.equal(late.body.message, 'Sorry, a dress in #SO2044 sold out while you paid · your money is being refunded.');
    assert.equal(late.body.data.status, 'cancelled');
    assert.equal(late.body.data.refunded, 690);
    // The sold-out one isn't on her list.
    assert.equal((await request(app).get('/api/me/dress-orders').set('authorization', token).expect(200)).body.meta.total, 1);

    const cancelled = await request(app).post(`/api/me/dress-orders/${a.body.data.order.id}/cancel`).set('authorization', token).send({ reason: 'Ordered by mistake' }).expect(200);
    assert.equal(cancelled.body.message, '#SO2043 cancelled · ₹690 will be refunded.');
    assert.equal(cancelled.body.data.refunded, 690);
    const d = await prisma.dress.findUniqueOrThrow({ where: { id: kurti.id } });
    assert.equal(d.stock, 1);
    assert.equal(d.sold, 0);
    // A cancelled order can't be paid again.
    const again = await request(app).post(`/api/me/dress-orders/${a.body.data.order.id}/checkout`).set('authorization', token).expect(409);
    assert.equal(again.body.message, 'This order can’t be paid any more. Please place it again from your bag.');
  });
});
