import { hasTestDb } from '../helpers/env.js';
import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { DEFAULT_SERVICES } from '../../src/contract/index.js';
import { prisma } from '../../src/db/prisma.js';
import { hashPassword } from '../../src/lib/crypto.js';
import { clearTables, migrateTestDatabase } from '../helpers/db.js';

/** Phase 1 against a real MySQL database: settings, services & designs, admin users. */
const app = createApp();
const skip = hasTestDb ? false : 'set TEST_DATABASE_URL in .env to run the database tests';

async function adminToken(role: 'superAdmin' | 'manager' | 'support' = 'superAdmin', email = `${role.toLowerCase()}@example.com`) {
  await prisma.adminUser.create({ data: { name: `Test ${role}`, email, role, passwordHash: await hashPassword('Secret@1234') } });
  const res = await request(app).post('/api/auth/admin/login').send({ email, password: 'Secret@1234' }).expect(200);
  return { token: `Bearer ${res.body.data.accessToken}`, id: res.body.data.account.id as string, refresh: res.body.data.refreshToken as string };
}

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

describe('Phase 1 with MySQL', { skip }, () => {
  before(() => migrateTestDatabase());
  beforeEach(() => clearTables());
  after(() => prisma.$disconnect());

  describe('settings', () => {
    it('starts from the defaults and anyone can read them', async () => {
      const res = await request(app).get('/api/settings').expect(200);
      assert.equal(res.body.data.advancePct, 40);
      assert.equal(res.body.data.commissionPct, 15);
      assert.equal(res.body.data.referralReward, 100);
      assert.deepEqual(res.body.data.visitSlots.length, 6);
    });

    it('a super admin changes the advance to 50%; the apps see it and the activity log records it', async () => {
      const { token } = await adminToken();
      const res = await request(app).patch('/api/admin/settings').set('authorization', token).send({ advancePct: 50, cashOnDelivery: false });
      assert.equal(res.status, 200);
      assert.equal(res.body.message, 'Settings saved. The apps use them from the next order.');
      assert.equal(res.body.data.advancePct, 50);
      const pub = await request(app).get('/api/settings').expect(200);
      assert.equal(pub.body.data.advancePct, 50);
      assert.equal(pub.body.data.cashOnDelivery, false);
      const log = await prisma.activityLog.findFirstOrThrow({ where: { action: 'settings.update' } });
      assert.equal(log.summary, 'Advance after measurements 40% → 50% · Cash at delivery on → off');
    });

    it('free bookings and the security deposit are admin settings', async () => {
      const pub = await request(app).get('/api/settings').expect(200);
      assert.equal(pub.body.data.freeBookings, 3);
      assert.equal(pub.body.data.commissionOnFreeBookings, false);
      assert.equal(pub.body.data.securityDeposit, 2000);
      const { token } = await adminToken();
      const res = await request(app).patch('/api/admin/settings').set('authorization', token).send({ freeBookings: 5, commissionOnFreeBookings: true, securityDeposit: 3000 });
      assert.equal(res.status, 200);
      assert.equal(res.body.data.freeBookings, 5);
      const log = await prisma.activityLog.findFirstOrThrow({ where: { action: 'settings.update' } });
      assert.equal(log.summary, 'Free bookings for new boutiques 3 → 5 · Security deposit ₹2,000 → ₹3,000 · Commission on free bookings off → on');
      const bad = await request(app).patch('/api/admin/settings').set('authorization', token).send({ freeBookings: 51, securityDeposit: -1 });
      assert.equal(bad.status, 422);
      assert.equal(bad.body.fields.freeBookings, 'Use 0–50.');
      assert.equal(bad.body.fields.securityDeposit, 'Use 0–100000.');
    });

    it('the Google Maps key: checked, given to the apps, and never written whole in the activity log', async () => {
      const { token } = await adminToken();
      const bad = await request(app).patch('/api/admin/settings').set('authorization', token).send({ mapsKey: 'not a key' });
      assert.equal(bad.status, 422);
      assert.equal(bad.body.fields.mapsKey, 'That doesn’t look like a Google Maps key. Copy it again from Google Cloud → Credentials.');
      const key = 'AIzaSyTestKey_1234567890abcd';
      await request(app).patch('/api/admin/settings').set('authorization', token).send({ mapsKey: ` ${key} ` }).expect(200);
      const pub = await request(app).get('/api/settings').expect(200);
      assert.equal(pub.body.data.mapsKey, key);
      const log = await prisma.activityLog.findFirstOrThrow({ where: { action: 'settings.update' } });
      assert.equal(log.summary, 'Google Maps key none → …abcd');
      await request(app).patch('/api/admin/settings').set('authorization', token).send({ mapsKey: '' }).expect(200);
      assert.equal((await request(app).get('/api/settings')).body.data.mapsKey, '');
    });

    it('checks the limits with friendly messages', async () => {
      const { token } = await adminToken();
      const res = await request(app).patch('/api/admin/settings').set('authorization', token).send({ advancePct: 5, visitSlots: ['25:00 PM'] });
      assert.equal(res.status, 422);
      assert.equal(res.body.fields.advancePct, 'Use 10–100.');
      assert.equal(res.body.fields['visitSlots.0'], 'Use a time like 5:00 PM.');
      const dup = await request(app).patch('/api/admin/settings').set('authorization', token).send({ visitSlots: ['5:00 pm', '5:00 PM'] });
      assert.equal(dup.body.fields.visitSlots, 'Each time slot can be added only once.');
      const range = await request(app).patch('/api/admin/settings').set('authorization', token).send({ scratchMin: 500, scratchMax: 100 });
      assert.equal(range.status, 422);
      const same = await request(app).patch('/api/admin/settings').set('authorization', token).send({ advancePct: 40 });
      assert.equal(same.status, 400);
      assert.equal(same.body.message, 'Nothing to save — change a setting first.');
    });

    it('a manager can read the settings but not change them', async () => {
      const { token } = await adminToken('manager');
      await request(app).get('/api/admin/settings').set('authorization', token).expect(200);
      const res = await request(app).patch('/api/admin/settings').set('authorization', token).send({ advancePct: 50 });
      assert.equal(res.status, 403);
      assert.equal(res.body.message, 'You don’t have access to this. Ask a super admin if you need it.');
    });
  });

  describe('services & designs', () => {
    it('customers get active services in the admin order, with types and design levels', async () => {
      await seedServices();
      await prisma.service.update({ where: { id: 'gown' }, data: { active: false } });
      const res = await request(app).get('/api/services').expect(200);
      assert.deepEqual(res.body.data.map((s: { id: string }) => s.id), ['blouse', 'kurthi', 'saree-blouse', 'lehenga']);
      const kurthi = res.body.data[1];
      assert.equal(kurthi.subServices.length, 5);
      assert.deepEqual(kurthi.designLevels.map((l: { id: string }) => l.id), ['basic', 'medium', 'heavy', 'custom']);
      assert.equal(kurthi.designLevels[3].kind, 'quote');
    });

    it('GET /config gives the apps settings and active services in one call', async () => {
      await seedServices();
      const { token } = await adminToken();
      await request(app).patch('/api/admin/settings').set('authorization', token).send({ advancePct: 50 }).expect(200);
      await request(app).post('/api/admin/services').set('authorization', token).send({ name: 'Salwar Suit' }).expect(201);
      const res = await request(app).get('/api/config').expect(200);
      assert.equal(res.body.data.settings.advancePct, 50);
      assert.equal(res.body.data.services.length, 6);
      assert.equal(res.body.data.services.at(-1).name, 'Salwar Suit');
    });

    it('a manager adds a service, a type and a design level', async () => {
      await seedServices();
      const { token } = await adminToken('manager');
      const add = await request(app).post('/api/admin/services').set('authorization', token).send({ name: 'Salwar Suit' });
      assert.equal(add.status, 201);
      assert.equal(add.body.data.id, 'salwar-suit');
      assert.equal(add.body.message, 'Service Salwar Suit added · boutiques can now set a price for it.');

      const type = await request(app).post('/api/admin/services/salwar-suit/types').set('authorization', token).send({ name: 'Patiala' });
      assert.equal(type.status, 201);
      assert.deepEqual(type.body.data.subServices, [{ id: 'patiala', name: 'Patiala', image: null }]);

      const level = await request(app).post('/api/admin/services/salwar-suit/design-levels').set('authorization', token).send({ name: 'Basic Design', kind: 'included' });
      assert.equal(level.status, 201);
      assert.deepEqual(level.body.data.designLevels, [{ id: 'basic-design', name: 'Basic Design', description: '', kind: 'included' }]);

      const pub = await request(app).get('/api/services').expect(200);
      assert.equal(pub.body.data.at(-1).name, 'Salwar Suit');
      assert.equal(await prisma.activityLog.count({ where: { entityType: 'service' } }), 3);
    });

    it('never repeats an item id and refuses duplicate names', async () => {
      await seedServices();
      const { token } = await adminToken();
      const dup = await request(app).post('/api/admin/services').set('authorization', token).send({ name: 'blouse' });
      assert.equal(dup.status, 409);
      assert.equal(dup.body.message, 'A service called blouse already exists.');
      const type = await request(app).post('/api/admin/services/lehenga/types').set('authorization', token).send({ name: 'Anarkali' });
      assert.equal(type.body.data.subServices[0].id, 'anarkali-2');
      const lvl = await request(app).post('/api/admin/services/lehenga/design-levels').set('authorization', token).send({ name: 'basic design', kind: 'extra' });
      assert.equal(lvl.status, 409);
    });

    it('renames, hides, reorders, edits and removes', async () => {
      await seedServices();
      const { token } = await adminToken();
      const hide = await request(app).patch('/api/admin/services/gown').set('authorization', token).send({ active: false });
      assert.equal(hide.body.message, 'Gown is now hidden from customers.');
      const order = ['gown', 'blouse', 'kurthi', 'saree-blouse', 'lehenga'];
      const re = await request(app).put('/api/admin/services/order').set('authorization', token).send({ ids: order });
      assert.deepEqual(re.body.data.map((s: { id: string }) => s.id), order);
      const bad = await request(app).put('/api/admin/services/order').set('authorization', token).send({ ids: ['gown'] });
      assert.equal(bad.status, 400);
      const edit = await request(app).patch('/api/admin/services/blouse/design-levels/heavy').set('authorization', token).send({ description: 'Maggam work' });
      assert.equal(edit.body.data.designLevels[2].description, 'Maggam work');
      assert.equal(edit.body.data.designLevels[2].name, 'Heavy Design');
      const rm = await request(app).delete('/api/admin/services/kurthi/types/anarkali').set('authorization', token);
      assert.equal(rm.body.message, 'Anarkali Kurthi removed from Kurthi.');
      const del = await request(app).delete('/api/admin/services/gown').set('authorization', token);
      assert.equal(del.body.message, 'Service Gown deleted.');
      assert.equal(await prisma.designLevel.count({ where: { serviceId: 'gown' } }), 0);
      const missing = await request(app).patch('/api/admin/services/gown').set('authorization', token).send({ name: 'Gown 2' });
      assert.equal(missing.status, 404);
    });

    it('a service and each type take a photo; the apps get them in /config', async () => {
      await seedServices();
      const { token } = await adminToken('manager');
      const photo = 'http://localhost:5000/uploads/service-photo/2026/12/blouse.jpg';
      const sub = 'http://localhost:5000/uploads/service-photo/2026/12/anarkali.jpg';
      const svc = await request(app).patch('/api/admin/services/blouse').set('authorization', token).send({ image: photo }).expect(200);
      assert.equal(svc.body.data.image, photo);
      const t = await request(app).patch('/api/admin/services/kurthi/types/anarkali').set('authorization', token).send({ image: sub }).expect(200);
      assert.equal(t.body.message, 'Anarkali Kurthi saved.');
      assert.equal(t.body.data.subServices.find((x: { id: string }) => x.id === 'anarkali').image, sub);
      const added = await request(app).post('/api/admin/services/kurthi/types').set('authorization', token).send({ name: 'Patiala', image: sub }).expect(201);
      assert.equal(added.body.data.subServices.at(-1).image, sub);
      const bad = await request(app).patch('/api/admin/services/kurthi/types/anarkali').set('authorization', token).send({ image: 'C:/photos/a.jpg' });
      assert.equal(bad.status, 422);
      const cleared = await request(app).patch('/api/admin/services/kurthi/types/anarkali').set('authorization', token).send({ image: null }).expect(200);
      assert.equal(cleared.body.data.subServices.find((x: { id: string }) => x.id === 'anarkali').image, null);
      const config = await request(app).get('/api/config').expect(200);
      const blouse = config.body.data.services.find((x: { id: string }) => x.id === 'blouse');
      assert.equal(blouse.image, photo);
      assert.equal(await prisma.activityLog.count({ where: { entityType: 'service', summary: { contains: 'photo' } } }), 3);
    });

    it('support can only look', async () => {
      await seedServices();
      const { token } = await adminToken('support');
      await request(app).get('/api/admin/services').set('authorization', token).expect(200);
      await request(app).post('/api/admin/services').set('authorization', token).send({ name: 'Saree Fall' }).expect(403);
    });
  });

  describe('admin users', () => {
    it('lists with search and filters, 15 a page', async () => {
      const { token } = await adminToken();
      for (let i = 0; i < 17; i++) await prisma.adminUser.create({ data: { name: `Helper ${i}`, email: `h${i}@example.com`, role: 'support', passwordHash: 'x' } });
      const first = await request(app).get('/api/admin/admins').set('authorization', token).expect(200);
      assert.equal(first.body.data.length, 15);
      assert.deepEqual(first.body.meta, { page: 1, limit: 15, total: 18, totalPages: 2 });
      const found = await request(app).get('/api/admin/admins?search=helper 1&role=support').set('authorization', token).expect(200);
      assert.ok(found.body.data.every((a: { name: string }) => a.name.startsWith('Helper 1')));
      assert.equal(typeof first.body.data[0].lastActive, 'string');
    });

    it('adds an admin who can log in, and turning them off signs them out', async () => {
      const { token } = await adminToken();
      const add = await request(app).post('/api/admin/admins').set('authorization', token).send({ name: 'Ravi', email: 'Ravi@Example.com', role: 'manager', password: 'Welcome@2026' });
      assert.equal(add.status, 201);
      assert.equal(add.body.data.email, 'ravi@example.com');
      assert.equal(add.body.message, 'Ravi added as Manager. Share the password with them so they can log in.');
      const login = await request(app).post('/api/auth/admin/login').send({ email: 'ravi@example.com', password: 'Welcome@2026' }).expect(200);

      const off = await request(app).patch(`/api/admin/admins/${add.body.data.id}`).set('authorization', token).send({ active: false });
      assert.equal(off.body.message, 'Ravi can no longer log in.');
      await request(app).post('/api/auth/refresh').send({ refreshToken: login.body.data.refreshToken }).expect(401);
      const again = await request(app).get('/api/auth/me').set('authorization', `Bearer ${login.body.data.accessToken}`);
      assert.equal(again.status, 403);

      const dup = await request(app).post('/api/admin/admins').set('authorization', token).send({ name: 'Ravi 2', email: 'ravi@example.com', role: 'support', password: 'Welcome@2026' });
      assert.equal(dup.status, 409);
      assert.equal(dup.body.message, 'Another admin already uses this email.');
    });

    it('keeps one super admin and stops you locking yourself out', async () => {
      const me = await adminToken();
      const self = await request(app).patch(`/api/admin/admins/${me.id}`).set('authorization', me.token).send({ active: false });
      assert.equal(self.status, 403);
      const other = await prisma.adminUser.create({ data: { name: 'Second', email: 'second@example.com', role: 'superAdmin', passwordHash: 'x' } });
      await request(app).patch(`/api/admin/admins/${other.id}`).set('authorization', me.token).send({ role: 'manager' }).expect(200);
      await prisma.adminUser.update({ where: { id: me.id }, data: { role: 'superAdmin' } });
      const lone = await prisma.adminUser.create({ data: { name: 'Off super', email: 'off@example.com', role: 'superAdmin', active: true, passwordHash: 'x' } });
      await request(app).patch(`/api/admin/admins/${lone.id}`).set('authorization', me.token).send({ active: false }).expect(200);
      const short = await request(app).post('/api/admin/admins').set('authorization', me.token).send({ name: 'Short', email: 'short@example.com', role: 'support', password: 'abc' });
      assert.equal(short.body.fields.password, 'Use at least 10 characters for the password.');
    });

    it('managers can’t manage admins', async () => {
      const { token } = await adminToken('manager');
      await request(app).get('/api/admin/admins').set('authorization', token).expect(403);
    });

    it('module access: chosen when adding, changed later, checked on every request, logged', async () => {
      const boss = await adminToken();
      // Added as Manager, but Money: Edit and no Offers.
      const add = await request(app)
        .post('/api/admin/admins')
        .set('authorization', boss.token)
        .send({ name: 'Ravi', email: 'ravi@example.com', role: 'manager', password: 'Welcome@2026', access: { money: 'edit', offers: 'none' } })
        .expect(201);
      assert.equal(add.body.data.access.money, 'edit');
      assert.equal(add.body.data.access.offers, 'none');
      assert.equal(add.body.data.access.boutiques, 'edit', 'the rest is the Manager template');
      assert.equal(add.body.data.customAccess, true);
      const stored = await prisma.adminUser.findUniqueOrThrow({ where: { id: add.body.data.id } });
      assert.deepEqual(stored.access, { money: 'edit', offers: 'none' }, 'only the difference is stored');

      const login = await request(app).post('/api/auth/admin/login').send({ email: 'ravi@example.com', password: 'Welcome@2026' }).expect(200);
      const ravi = `Bearer ${login.body.data.accessToken}`;
      assert.equal(login.body.data.account.access.money, 'edit');
      await request(app).get('/api/admin/coupons').set('authorization', ravi).expect(403);
      const withdrawals = await request(app).get('/api/admin/withdrawals').set('authorization', ravi).expect(200);
      assert.ok(Array.isArray(withdrawals.body.data));

      // The super admin takes Money away again: the next request already says no.
      const changed = await request(app).patch(`/api/admin/admins/${add.body.data.id}`).set('authorization', boss.token).send({ access: { money: 'none', offers: 'view' } }).expect(200);
      assert.equal(changed.body.message, 'Ravi’s access saved. It applies from their next click.');
      const no = await request(app).get('/api/admin/withdrawals').set('authorization', ravi).expect(403);
      assert.equal(no.body.message, 'You don’t have access to this. Ask a super admin if you need it.');
      await request(app).get('/api/admin/coupons').set('authorization', ravi).expect(200);
      await request(app).post('/api/admin/coupons').set('authorization', ravi).send({}).expect(403);
      const me = await request(app).get('/api/auth/me').set('authorization', ravi).expect(200);
      assert.equal(me.body.data.access.money, 'none');
      const log = await prisma.activityLog.findFirst({ where: { action: 'admin.update', entityId: add.body.data.id } });
      assert.match(log!.summary, /Money & withdrawals: Edit → None, Offers & rewards: None → View/);

      // Back to the template: nothing is stored; a new role starts from its own template.
      const back = await request(app).patch(`/api/admin/admins/${add.body.data.id}`).set('authorization', boss.token).send({ access: { money: 'view', offers: 'edit' } }).expect(200);
      assert.equal(back.body.data.customAccess, false);
      assert.equal((await prisma.adminUser.findUniqueOrThrow({ where: { id: add.body.data.id } })).access, null);
      await request(app).patch(`/api/admin/admins/${add.body.data.id}`).set('authorization', boss.token).send({ access: { reviews: 'none' } }).expect(200);
      const support = await request(app).patch(`/api/admin/admins/${add.body.data.id}`).set('authorization', boss.token).send({ role: 'support' }).expect(200);
      assert.equal(support.body.data.access.reviews, 'edit', 'Support’s template, not the old choice');
    });

    it('module access: nobody past View on admin users but super admins; not for super admins; not your own', async () => {
      const boss = await adminToken();
      const helper = await prisma.adminUser.create({ data: { name: 'Helper', email: 'helper@example.com', role: 'support', passwordHash: 'x' } });
      const up = await request(app).patch(`/api/admin/admins/${helper.id}`).set('authorization', boss.token).send({ access: { admins: 'edit', activity: 'edit' } }).expect(200);
      assert.equal(up.body.data.access.admins, 'view');
      assert.equal(up.body.data.access.activity, 'view');
      const sup = await request(app).post('/api/admin/admins').set('authorization', boss.token).send({ name: 'Boss 2', email: 'boss2@example.com', role: 'superAdmin', password: 'Welcome@2026', access: { money: 'none' } }).expect(400);
      assert.equal(sup.body.message, 'A super admin always has full access. Change the role first to limit it.');
      const self = await request(app).patch(`/api/admin/admins/${boss.id}`).set('authorization', boss.token).send({ access: { money: 'none' } });
      assert.equal(self.status, 403);
      const odd = await request(app).patch(`/api/admin/admins/${helper.id}`).set('authorization', boss.token).send({ access: { money: 'owner' } });
      assert.equal(odd.status, 422);
      // Admin users: View — the list opens, adding doesn't.
      const viewer = await adminToken('manager', 'viewer@example.com');
      await prisma.adminUser.update({ where: { id: viewer.id }, data: { access: { admins: 'view' } } });
      await request(app).get('/api/admin/admins').set('authorization', viewer.token).expect(200);
      await request(app).post('/api/admin/admins').set('authorization', viewer.token).send({ name: 'X Y', email: 'xy@example.com', role: 'support', password: 'Welcome@2026' }).expect(403);
    });
  });
});
