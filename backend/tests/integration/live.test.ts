import { hasTestDb } from '../helpers/env.js';
import assert from 'node:assert/strict';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, before, beforeEach, describe, it } from 'node:test';
import { io as connect, type Socket } from 'socket.io-client';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { LIVE_EVENTS, LIVE_PATH, type LiveChange } from '../../src/contract/index.js';
import { prisma } from '../../src/db/prisma.js';
import { hashPassword } from '../../src/lib/crypto.js';
import { attachRealtime, closeRealtime } from '../../src/realtime/hub.js';
import { liveOrder } from '../../src/realtime/live.js';
import { notify } from '../../src/services/notify.js';
import { clearTables, migrateTestDatabase } from '../helpers/db.js';

/** The live updates (WebSocket): who may connect, and that each app hears only about its own things. */
const app = createApp();
const skip = hasTestDb ? false : 'set TEST_DATABASE_URL in .env to run the database tests';

let server: Server;
let url = '';
const sockets: Socket[] = [];

async function login(phone: string, appName: 'customer' | 'partner') {
  await request(app).post('/api/auth/otp/request').send({ phone, app: appName }).expect(200);
  const res = await request(app).post('/api/auth/otp/verify').send({ phone, app: appName, code: '1234' }).expect(200);
  return { token: res.body.data.accessToken as string, id: res.body.data.account.id as string };
}

async function adminLogin() {
  await prisma.adminUser.create({ data: { name: 'Test admin', email: 'live@example.com', role: 'superAdmin', passwordHash: await hashPassword('Secret@1234') } });
  const res = await request(app).post('/api/auth/admin/login').send({ email: 'live@example.com', password: 'Secret@1234' }).expect(200);
  return res.body.data.accessToken as string;
}

/** Connects like an app does; resolves once logged in, rejects with the server's reason. */
function open(token: string | undefined): Promise<Socket> {
  const socket = connect(url, { path: LIVE_PATH, transports: ['websocket'], reconnection: false, auth: token ? { token } : {} });
  sockets.push(socket);
  return new Promise((resolve, reject) => {
    socket.once('connect', () => resolve(socket));
    socket.once('connect_error', err => reject(err));
  });
}

/** Every `changed` a socket hears. */
function heard(socket: Socket) {
  const got: LiveChange[] = [];
  socket.on(LIVE_EVENTS.changed, (m: LiveChange) => got.push(m));
  return got;
}

/** Past the hub's short hold (it sends one message per room every 150 ms at most). */
const settle = () => new Promise(r => setTimeout(r, 400));

describe('Live updates (WebSocket)', { skip }, () => {
  before(async () => {
    migrateTestDatabase();
    server = createServer(app);
    attachRealtime(server);
    await new Promise<void>(r => server.listen(0, '127.0.0.1', () => r()));
    url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  beforeEach(async () => {
    sockets.splice(0).forEach(s => s.close());
    await clearTables();
  });
  after(async () => {
    sockets.splice(0).forEach(s => s.close());
    await closeRealtime();
    await new Promise(r => server.close(() => r(null)));
    await clearTables();
    await prisma.$disconnect();
  });

  it('refuses a socket without a valid login, and a blocked customer', async () => {
    await assert.rejects(open(undefined), /session_expired/);
    await assert.rejects(open('not-a-token'), /session_expired/);
    const priya = await login('9876543210', 'customer');
    await prisma.customer.update({ where: { id: priya.id }, data: { status: 'blocked' } });
    await assert.rejects(open(priya.token), /account_blocked/);
  });

  it('tells only that account’s apps, with what to load again', async () => {
    const priya = await login('9876543210', 'customer');
    const sneha = await login('9876543211', 'customer');
    const vani = await login('9848012345', 'partner');
    const priyaHears = heard(await open(priya.token));
    const priyaTab = heard(await open(priya.token));
    const snehaHears = heard(await open(sneha.token));
    const vaniHears = heard(await open(vani.token));

    await notify({ type: 'customer', id: priya.id }, { title: 'Your order is ready', body: '#MB1045', data: { kind: 'order', id: 'MB1045' } });
    await settle();
    // Every phone and tab of hers; nobody else.
    assert.deepEqual(priyaHears, [{ tags: ['notifications', 'orders'], id: 'MB1045' }]);
    assert.deepEqual(priyaTab, [{ tags: ['notifications', 'orders'], id: 'MB1045' }]);
    assert.deepEqual(snehaHears, []);
    assert.deepEqual(vaniHears, []);
  });

  it('sends one message for changes made together', async () => {
    const vani = await login('9848012345', 'partner');
    const got = heard(await open(vani.token));
    await notify({ type: 'partner', id: vani.id }, { title: 'Withdrawal paid', body: '₹4,000', data: { kind: 'wallet' } });
    await notify({ type: 'partner', id: vani.id }, { title: 'New booking', body: '#MB1046', data: { kind: 'order', id: 'MB1046' } });
    await settle();
    assert.equal(got.length, 1);
    assert.deepEqual(new Set(got[0]?.tags), new Set(['notifications', 'wallet', 'orders']));
  });

  it('an admin’s settings save reaches every customer and boutique app, not the admin panels', async () => {
    const admin = await adminLogin();
    const priya = await login('9876543210', 'customer');
    const vani = await login('9848012345', 'partner');
    const customerHears = heard(await open(priya.token));
    const partnerHears = heard(await open(vani.token));
    const adminHears = heard(await open(admin));

    await request(app).patch('/api/admin/settings').set('authorization', `Bearer ${admin}`).send({ homeVisitFee: 150 }).expect(200);
    await settle();
    assert.deepEqual(customerHears, [{ tags: ['config'], everyone: true }]);
    assert.deepEqual(partnerHears, [{ tags: ['config'], everyone: true }]);
    assert.deepEqual(adminHears, []);

    // A refused save changes nothing, so nobody reloads.
    await request(app).patch('/api/admin/settings').set('authorization', `Bearer ${admin}`).send({ homeVisitFee: 150 }).expect(400);
    await settle();
    assert.equal(customerHears.length, 1);
  });

  it('an order that doesn’t exist is never announced', async () => {
    const admin = await adminLogin();
    const adminHears = heard(await open(admin));
    liveOrder('MB0000');
    await settle();
    assert.deepEqual(adminHears, []);
  });
});
