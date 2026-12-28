import { hasTestDb } from '../helpers/env.js';
import assert from 'node:assert/strict';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, before, beforeEach, describe, it } from 'node:test';
import { io as connect, type Socket } from 'socket.io-client';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { DEFAULT_SERVICES, LIVE_PATH, TRIP_EVENTS, type TripPointMessage, type TripWatchAck } from '../../src/contract/index.js';
import { prisma } from '../../src/db/prisma.js';
import { todayIst } from '../../src/modules/orders/orders.service.js';
import { forgetTrips } from '../../src/modules/trips/trips.service.js';
import { attachRealtime, closeRealtime } from '../../src/realtime/hub.js';
import { afterResponseSettled } from '../../src/services/afterResponse.js';
import { clearTables, migrateTestDatabase } from '../helpers/db.js';

/** Live trips: the boutique on its way to her, shown on her map; ends at her door or with the order. */
const app = createApp();
const skip = hasTestDb ? false : 'set TEST_DATABASE_URL in .env to run the database tests';

/** Her pin: Pearl Plaza, Jubilee Hills. */
const DOOR = { lat: 17.4326, lng: 78.4071 };
/** About 2.5 km away (the boutique's shop). */
const SHOP = { lat: 17.4126, lng: 78.4211 };
/** About 120 m from her door. */
const NEAR = { lat: 17.4337, lng: 78.4071 };

let server: Server;
let url = '';
const sockets: Socket[] = [];

const inDays = (n: number) => {
  const d = new Date(`${todayIst()}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

async function seed() {
  const blouse = DEFAULT_SERVICES.find(s => s.id === 'blouse')!;
  await prisma.service.create({
    data: {
      id: blouse.id,
      name: blouse.name,
      active: true,
      sortOrder: 0,
      subServices: { create: blouse.subServices.map((sub, i) => ({ id: sub.id, name: sub.name, sortOrder: i })) },
      designLevels: { create: blouse.designLevels.map((l, i) => ({ key: l.id, name: l.name, description: l.description, kind: l.kind, sortOrder: i })) },
    },
  });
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
      approvedAt: new Date('2026-01-01'),
      prices: { create: [{ itemId: 'blouse', price: 700 }] },
    },
  });
  for (const [phone, name] of [
    ['9876543210', 'Priya Sharma'],
    ['9876543211', 'Sneha Rao'],
  ] as const) {
    await prisma.customer.create({
      data: {
        phone: `+91${phone}`,
        name,
        area: 'Jubilee Hills',
        addresses: { create: { label: 'Home', flat: 'Flat 302', line1: 'Pearl Plaza, Road No. 36', area: 'Jubilee Hills', city: 'Hyderabad', pincode: '500033', isDefault: true, latitude: DOOR.lat, longitude: DOOR.lng } },
      },
    });
  }
}

async function login(phone: string, appName: 'customer' | 'partner') {
  await request(app).post('/api/auth/otp/request').send({ phone, app: appName }).expect(200);
  const res = await request(app).post('/api/auth/otp/verify').send({ phone, app: appName, code: '1234' }).expect(200);
  return res.body.data.accessToken as string;
}

/** Priya books, Sri Vani accepts: the visit trip can start. */
async function acceptedOrder() {
  const priya = await login('9876543210', 'customer');
  const vani = await login('9555000111', 'partner');
  const address = await prisma.customerAddress.findFirstOrThrow({ where: { customer: { phone: '+919876543210' } } });
  const booked = await request(app)
    .post('/api/me/orders')
    .set('authorization', `Bearer ${priya}`)
    .send({ boutiqueId: 'sri-vani', items: [{ itemId: 'blouse', person: 'Priya', designLevelId: 'basic' }], visit: { date: inDays(2), time: '4:00 PM' }, addressId: address.id })
    .expect(201);
  const id = booked.body.data.id as string;
  assert.deepEqual(booked.body.data.visit.pin, DOOR);
  return { id, priya, vani };
}

function open(token: string): Promise<Socket> {
  const socket = connect(url, { path: LIVE_PATH, transports: ['websocket'], reconnection: false, auth: { token } });
  sockets.push(socket);
  return new Promise((resolve, reject) => {
    socket.once('connect', () => resolve(socket));
    socket.once('connect_error', reject);
  });
}
const ask = <T>(socket: Socket, event: string, payload: unknown) => new Promise<T>(resolve => socket.emit(event, payload, (a: T) => resolve(a)));
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
const titles = async (phone: string) => (await prisma.notification.findMany({ where: { actorId: (await prisma.customer.findFirstOrThrow({ where: { phone: `+91${phone}` } })).id }, orderBy: { createdAt: 'asc' } })).map(n => n.title);

describe('Live trips', { skip }, () => {
  before(async () => {
    migrateTestDatabase();
    server = createServer(app);
    attachRealtime(server);
    await new Promise<void>(r => server.listen(0, '127.0.0.1', () => r()));
    url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  beforeEach(async () => {
    sockets.splice(0).forEach(s => s.close());
    forgetTrips();
    await clearTables();
    await seed();
  });
  after(async () => {
    sockets.splice(0).forEach(s => s.close());
    await closeRealtime();
    await new Promise(r => server.close(() => r(null)));
    await clearTables();
    await prisma.$disconnect();
  });

  it('starts only once accepted; she watches it live; Reached works only near her door, then it stops', async () => {
    const { id, priya, vani } = await acceptedOrder().then(async o => {
      const early = await request(app).post(`/api/partner/orders/${o.id}/trip`).set('authorization', `Bearer ${o.vani}`).expect(400);
      assert.equal(early.body.code, 'trip_not_now');
      await request(app).post(`/api/partner/orders/${o.id}/accept`).set('authorization', `Bearer ${o.vani}`).expect(200);
      return o;
    });

    const started = await request(app).post(`/api/partner/orders/${id}/trip`).set('authorization', `Bearer ${vani}`).expect(200);
    assert.equal(started.body.message, 'Trip started · Priya can see you on the map. Tap Reached at her door.');
    assert.equal(started.body.data.order.trip.kind, 'visit');
    const token = started.body.data.tripToken as string;
    // Opening the app again gives the same trip.
    const again = await request(app).post(`/api/partner/orders/${id}/trip`).set('authorization', `Bearer ${vani}`).expect(200);
    assert.equal(again.body.data.order.trip.id, started.body.data.order.trip.id);
    await afterResponseSettled();
    assert.ok((await titles('9876543210')).includes('Sri Vani Boutique is on the way'));

    // Her app watches the order; the answer carries her pin and the trip so far.
    const hers = await open(priya);
    const watched = await ask<TripWatchAck>(hers, TRIP_EVENTS.watch, { orderId: id });
    assert.ok(watched.ok);
    assert.deepEqual(watched.ok && watched.pin, DOOR);
    assert.equal(watched.ok && watched.trip?.kind, 'visit');
    const points: TripPointMessage[] = [];
    hers.on(TRIP_EVENTS.point, (p: TripPointMessage) => points.push(p));

    // Nobody else can watch it.
    const sneha = await open(await login('9876543211', 'customer'));
    assert.equal((await ask<TripWatchAck>(sneha, TRIP_EVENTS.watch, { orderId: id })).ok, false);
    assert.equal((await ask<TripWatchAck>(await open(vani), TRIP_EVENTS.watch, { orderId: id })).ok, false);

    // The Android service posts a point with the trip token: she sees it at once.
    const point = await request(app).post('/api/trips/location').set('authorization', `Bearer ${token}`).send({ lat: SHOP.lat, lng: SHOP.lng, accuracy: 12 }).expect(200);
    assert.equal(point.body.data.active, true);
    await wait(150);
    assert.equal(points.length, 1);
    assert.deepEqual({ lat: points[0]?.lat, lng: points[0]?.lng, accuracy: points[0]?.accuracy }, { ...SHOP, accuracy: 12 });
    // Saved too: opening her map now starts from there.
    const reopened = await ask<TripWatchAck>(hers, TRIP_EVENTS.watch, { orderId: id });
    assert.equal(reopened.ok && reopened.trip?.last?.lat, SHOP.lat);

    // A broken point and a stranger's token are refused.
    await request(app).post('/api/trips/location').set('authorization', `Bearer ${token}`).send({ lat: 'x', lng: 1 }).expect(422);
    await request(app).post('/api/trips/location').set('authorization', `Bearer ${priya}`).send(SHOP).expect(401);

    // Reached from 2.5 km away: refused, with how far.
    const far = await request(app).post(`/api/partner/orders/${id}/trip/reached`).set('authorization', `Bearer ${vani}`).send({ ...SHOP, accuracy: 10 }).expect(400);
    assert.equal(far.body.code, 'too_far');
    assert.match(far.body.message, /^You are 2\.\d km from the customer\. Tap Reached within 200 m of the address\.$/);
    const near = await request(app).post(`/api/partner/orders/${id}/trip/reached`).set('authorization', `Bearer ${vani}`).send({ ...NEAR, accuracy: 10 }).expect(200);
    assert.equal(near.body.message, 'Reached · Priya knows you’re at the door.');
    assert.equal(near.body.data.trip, null);
    // The background service's next point hears that it's over.
    const after = await request(app).post('/api/trips/location').set('authorization', `Bearer ${token}`).send(NEAR).expect(200);
    assert.equal(after.body.data.active, false);
    await afterResponseSettled();
    assert.ok((await titles('9876543210')).includes('Sri Vani Boutique is at your door'));
    const trip = await prisma.orderTrip.findFirstOrThrow({ where: { orderId: id } });
    assert.equal(trip.endReason, 'reached');
    assert.ok(trip.reachedAt);
  });

  it('ends by itself when the order is cancelled; the iPhone path sends over the socket', async () => {
    const { id, priya, vani } = await acceptedOrder();
    await request(app).post(`/api/partner/orders/${id}/accept`).set('authorization', `Bearer ${vani}`).expect(200);
    await request(app).post(`/api/partner/orders/${id}/trip`).set('authorization', `Bearer ${vani}`).expect(200);

    const hers = await open(priya);
    await ask(hers, TRIP_EVENTS.watch, { orderId: id });
    const points: TripPointMessage[] = [];
    const changes: unknown[] = [];
    hers.on(TRIP_EVENTS.point, (p: TripPointMessage) => points.push(p));
    hers.on(TRIP_EVENTS.changed, (c: unknown) => changes.push(c));

    const phone = await open(vani);
    const sent = await ask<{ ok: boolean; active: boolean }>(phone, TRIP_EVENTS.send, { orderId: id, ...SHOP, accuracy: 8 });
    assert.deepEqual(sent, { ok: true, active: true });
    await wait(150);
    assert.equal(points.length, 1);
    // Her app can't send points for the boutique.
    assert.deepEqual(await ask(hers, TRIP_EVENTS.send, { orderId: id, ...DOOR }), { ok: false, active: false });

    await request(app).post(`/api/me/orders/${id}/cancel`).set('authorization', `Bearer ${priya}`).send({}).expect(200);
    await afterResponseSettled();
    await wait(150);
    assert.deepEqual(changes, [{ orderId: id }]);
    assert.equal((await prisma.orderTrip.findFirstOrThrow({ where: { orderId: id } })).endReason, 'cancelled');
    assert.deepEqual(await ask(phone, TRIP_EVENTS.send, { orderId: id, ...SHOP }), { ok: true, active: false });
  });

  it('the boutique can end a trip itself; one phone makes one trip at a time', async () => {
    const first = await acceptedOrder();
    await request(app).post(`/api/partner/orders/${first.id}/accept`).set('authorization', `Bearer ${first.vani}`).expect(200);
    await request(app).post(`/api/partner/orders/${first.id}/trip`).set('authorization', `Bearer ${first.vani}`).expect(200);
    const stopped = await request(app).post(`/api/partner/orders/${first.id}/trip/stop`).set('authorization', `Bearer ${first.vani}`).expect(200);
    assert.equal(stopped.body.message, 'Trip ended · location sharing stopped.');
    const none = await request(app).post(`/api/partner/orders/${first.id}/trip/stop`).set('authorization', `Bearer ${first.vani}`).expect(400);
    assert.equal(none.body.message, 'This trip has already ended.');

    const second = await acceptedOrder();
    await request(app).post(`/api/partner/orders/${second.id}/accept`).set('authorization', `Bearer ${second.vani}`).expect(200);
    await request(app).post(`/api/partner/orders/${first.id}/trip`).set('authorization', `Bearer ${first.vani}`).expect(200);
    await request(app).post(`/api/partner/orders/${second.id}/trip`).set('authorization', `Bearer ${second.vani}`).expect(200);
    const open = await prisma.orderTrip.findMany({ where: { endedAt: null } });
    assert.deepEqual(open.map(t => t.orderId), [second.id]);
  });
});
