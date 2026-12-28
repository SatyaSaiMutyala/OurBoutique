import { hasTestDb } from '../helpers/env.js';
import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { prisma } from '../../src/db/prisma.js';
import { hashPassword } from '../../src/lib/crypto.js';
import { clearTables, migrateTestDatabase } from '../helpers/db.js';

/** Phase 2 against a real MySQL database: the customer's profile, addresses, saved boutiques; admin → Customers. */
const app = createApp();
const skip = hasTestDb ? false : 'set TEST_DATABASE_URL in .env to run the database tests';

async function customerLogin(phone = '9876543210') {
  await request(app).post('/api/auth/otp/request').send({ phone, app: 'customer' }).expect(200);
  const res = await request(app).post('/api/auth/otp/verify').send({ phone, app: 'customer', code: '1234' }).expect(200);
  return { token: `Bearer ${res.body.data.accessToken}`, id: res.body.data.account.id as string, refresh: res.body.data.refreshToken as string };
}

async function adminToken(role: 'superAdmin' | 'manager' | 'support' = 'superAdmin') {
  const email = `${role.toLowerCase()}@example.com`;
  await prisma.adminUser.create({ data: { name: `Test ${role}`, email, role, passwordHash: await hashPassword('Secret@1234') } });
  const res = await request(app).post('/api/auth/admin/login').send({ email, password: 'Secret@1234' }).expect(200);
  return `Bearer ${res.body.data.accessToken}`;
}

const homeAddress = { label: 'Home', flat: 'Flat 302', line1: 'Pearl Plaza, Road No. 36', area: 'Jubilee Hills', city: 'Hyderabad', pincode: '500033' };
const workAddress = { label: 'Work', line1: '4th Floor, Cyber Towers', area: 'Madhapur', city: 'Hyderabad', pincode: '500081' };

describe('Phase 2 with MySQL', { skip }, () => {
  before(() => migrateTestDatabase());
  beforeEach(() => clearTables());
  after(() => prisma.$disconnect());

  describe('profile', () => {
    it('a new customer gets a referral code; saving her name gives a friendlier one', async () => {
      const { token } = await customerLogin();
      const first = await request(app).get('/api/me/profile').set('authorization', token).expect(200);
      assert.equal(first.body.data.phone, '9876543210');
      assert.equal(first.body.data.name, null);
      assert.match(first.body.data.referralCode, /^MSB[A-Z0-9]{6}$/);

      const res = await request(app).patch('/api/me/profile').set('authorization', token).send({ name: '  Priya Sharma ', email: 'Priya@Example.com', area: 'Jubilee Hills', city: 'Hyderabad' });
      assert.equal(res.status, 200);
      assert.equal(res.body.message, 'Your profile is saved.');
      assert.equal(res.body.data.name, 'Priya Sharma');
      assert.equal(res.body.data.email, 'priya@example.com');
      assert.match(res.body.data.referralCode, /^PRIYA\d{3}$/);

      const me = await request(app).get('/api/auth/me').set('authorization', token).expect(200);
      assert.equal(me.body.data.profileComplete, true);

      const cleared = await request(app).patch('/api/me/profile').set('authorization', token).send({ email: '' }).expect(200);
      assert.equal(cleared.body.data.email, null);
      assert.equal(cleared.body.data.referralCode, res.body.data.referralCode, 'the code does not change again');
    });

    it('bad details come back per field; the phone number cannot be changed here', async () => {
      const { token } = await customerLogin();
      const res = await request(app).patch('/api/me/profile').set('authorization', token).send({ name: 'P', email: 'not-an-email' });
      assert.equal(res.status, 422);
      assert.equal(res.body.message, 'Please check the highlighted details and try again.');
      assert.equal(res.body.fields.name, 'Please enter at least 2 characters.');
      assert.equal(res.body.fields.email, 'Enter a valid email address.');
      const phone = await request(app).patch('/api/me/profile').set('authorization', token).send({ phone: '9000000000' });
      assert.equal(phone.status, 422);
    });

    it('needs a customer login', async () => {
      await request(app).get('/api/me/profile').expect(401);
      const admin = await adminToken();
      const res = await request(app).get('/api/me/profile').set('authorization', admin).expect(403);
      assert.equal(res.body.message, 'This account can’t use this app.');
    });
  });

  describe('addresses', () => {
    it('the first address is the default; a new default takes over; removing the default passes it on', async () => {
      const { token } = await customerLogin();
      const a = await request(app).post('/api/me/addresses').set('authorization', token).send(homeAddress);
      assert.equal(a.status, 201);
      assert.equal(a.body.message, 'Address saved.');
      assert.equal(a.body.data.isDefault, true);
      const b = await request(app).post('/api/me/addresses').set('authorization', token).send(workAddress).expect(201);
      assert.equal(b.body.data.isDefault, false);
      assert.equal(b.body.data.flat, null);

      const made = await request(app).patch(`/api/me/addresses/${b.body.data.id}`).set('authorization', token).send({ isDefault: true }).expect(200);
      assert.equal(made.body.message, 'This is now your default address.');
      let list = await request(app).get('/api/me/addresses').set('authorization', token).expect(200);
      assert.deepEqual(list.body.data.map((x: { label: string; isDefault: boolean }) => [x.label, x.isDefault]), [['Work', true], ['Home', false]]);

      // "false" on the default is ignored: one address always stays the default.
      await request(app).patch(`/api/me/addresses/${b.body.data.id}`).set('authorization', token).send({ isDefault: false, area: 'HITEC City' }).expect(200);
      list = await request(app).get('/api/me/addresses').set('authorization', token).expect(200);
      assert.equal(list.body.data[0].isDefault, true);
      assert.equal(list.body.data[0].area, 'HITEC City');

      const del = await request(app).delete(`/api/me/addresses/${b.body.data.id}`).set('authorization', token).expect(200);
      assert.equal(del.body.message, 'Address removed.');
      list = await request(app).get('/api/me/addresses').set('authorization', token).expect(200);
      assert.equal(list.body.data.length, 1);
      assert.equal(list.body.data[0].isDefault, true);
    });

    it('checks the PIN code and keeps each customer to her own addresses', async () => {
      const priya = await customerLogin();
      const bad = await request(app).post('/api/me/addresses').set('authorization', priya.token).send({ ...homeAddress, pincode: '5000' });
      assert.equal(bad.status, 422);
      assert.equal(bad.body.fields.pincode, 'Enter the 6-digit PIN code.');

      const mine = await request(app).post('/api/me/addresses').set('authorization', priya.token).send(homeAddress).expect(201);
      const sneha = await customerLogin('9849012345');
      const res = await request(app).patch(`/api/me/addresses/${mine.body.data.id}`).set('authorization', sneha.token).send({ area: 'Kondapur' });
      assert.equal(res.status, 404);
      assert.equal(res.body.message, 'We couldn’t find this address. It may have been removed.');
      await request(app).delete(`/api/me/addresses/${mine.body.data.id}`).set('authorization', sneha.token).expect(404);
    });

    it('keeps at most 10 addresses', async () => {
      const { token, id } = await customerLogin();
      await prisma.customerAddress.createMany({ data: Array.from({ length: 10 }, (_, i) => ({ ...workAddress, label: 'Other' as const, customerId: id, isDefault: i === 0 })) });
      const res = await request(app).post('/api/me/addresses').set('authorization', token).send(homeAddress);
      assert.equal(res.status, 409);
      assert.equal(res.body.message, 'You can save up to 10 addresses. Remove one to add another.');
    });
  });

  describe('saved boutiques', () => {
    it('hearts and un-hearts boutiques, newest first; saving twice is fine', async () => {
      for (const [id, phone] of [['sri-vani', '+919848012345'], ['manju-fashion-hub', '+919849011122']] as const) {
        const partner = await prisma.partnerAccount.create({ data: { phone, status: 'active' } });
        await prisma.boutique.create({ data: { id, code: `TLR${phone.slice(-4)}`, partnerId: partner.id, name: id, ownerName: 'Owner', address: 'Road No. 10', area: 'Jubilee Hills', tags: [], closedOn: [] } });
      }
      const { token } = await customerLogin();
      const one = await request(app).put('/api/me/saved-boutiques/sri-vani').set('authorization', token).expect(200);
      assert.equal(one.body.message, 'Saved to your boutiques.');
      await new Promise(r => setTimeout(r, 5));
      await request(app).put('/api/me/saved-boutiques/manju-fashion-hub').set('authorization', token).expect(200);
      const again = await request(app).put('/api/me/saved-boutiques/sri-vani').set('authorization', token).expect(200);
      assert.deepEqual(again.body.data, ['manju-fashion-hub', 'sri-vani']);
      const off = await request(app).delete('/api/me/saved-boutiques/sri-vani').set('authorization', token).expect(200);
      assert.equal(off.body.message, 'Removed from saved boutiques.');
      assert.deepEqual(off.body.data, ['manju-fashion-hub']);
      const list = await request(app).get('/api/me/saved-boutiques').set('authorization', token).expect(200);
      assert.deepEqual(list.body.data, ['manju-fashion-hub']);
      await request(app).put('/api/me/saved-boutiques/Not%20a%20slug').set('authorization', token).expect(422);
    });
  });

  describe('admin → Customers', () => {
    it('lists 15 a page, newest first, with search by name, number (however typed), area and status', async () => {
      const admin = await adminToken('support');
      await prisma.customer.createMany({
        data: Array.from({ length: 17 }, (_, i) => ({
          phone: `+9198765432${String(i).padStart(2, '0')}`,
          name: i === 3 ? 'Sneha Reddy' : `Customer ${i}`,
          area: i === 5 ? 'Gachibowli' : 'Kondapur',
          status: i === 7 ? ('blocked' as const) : ('active' as const),
          createdAt: new Date(Date.UTC(2026, 11, 1 + i)),
        })),
      });
      const first = await request(app).get('/api/admin/customers').set('authorization', admin).expect(200);
      assert.equal(first.body.data.length, 15);
      assert.deepEqual(first.body.meta, { page: 1, limit: 15, total: 17, totalPages: 2 });
      assert.equal(first.body.data[0].name, 'Customer 16');
      assert.equal(first.body.data[0].phone, '9876543216');

      const byName = await request(app).get('/api/admin/customers?search=sneha').set('authorization', admin).expect(200);
      assert.deepEqual(byName.body.data.map((c: { name: string }) => c.name), ['Sneha Reddy']);
      const byPhone = await request(app).get(`/api/admin/customers?search=${encodeURIComponent('+91 98765 43203')}`).set('authorization', admin).expect(200);
      assert.deepEqual(byPhone.body.data.map((c: { name: string }) => c.name), ['Sneha Reddy']);
      const byArea = await request(app).get('/api/admin/customers?search=gachi').set('authorization', admin).expect(200);
      assert.deepEqual(byArea.body.data.map((c: { name: string }) => c.name), ['Customer 5']);
      const blocked = await request(app).get('/api/admin/customers?status=blocked').set('authorization', admin).expect(200);
      assert.deepEqual(blocked.body.data.map((c: { name: string }) => c.name), ['Customer 7']);
      const joined = await request(app).get('/api/admin/customers?from=2026-12-16&to=2026-12-17&sort=name').set('authorization', admin).expect(200);
      assert.deepEqual(joined.body.data.map((c: { name: string }) => c.name), ['Customer 15', 'Customer 16']);
    });

    it('a manager adds a customer, who then logs in with that number', async () => {
      const admin = await adminToken('manager');
      const res = await request(app).post('/api/admin/customers').set('authorization', admin).send({ name: 'Meena Kumari', phone: '98481 23456', area: 'Kondapur', city: 'Hyderabad', email: '' });
      assert.equal(res.status, 201);
      assert.equal(res.body.message, 'Customer Meena Kumari added · they can log in with 9848123456.');
      assert.equal(res.body.data.phone, '9848123456');
      assert.equal(res.body.data.email, null);
      assert.match(res.body.data.referralCode, /^MEENA\d{3}$/);
      assert.deepEqual(res.body.data.addresses, []);

      const dup = await request(app).post('/api/admin/customers').set('authorization', admin).send({ name: 'Someone', phone: '9848123456' });
      assert.equal(dup.status, 409);
      assert.equal(dup.body.message, 'Another customer already uses this mobile number.');

      const login = await customerLogin('9848123456');
      assert.equal(login.id, res.body.data.id);
      const log = await prisma.activityLog.findFirstOrThrow({ where: { action: 'customer.create' } });
      assert.equal(log.summary, 'Added customer Meena Kumari (9848123456)');
    });

    it('support can look but not change', async () => {
      const admin = await adminToken('support');
      const res = await request(app).post('/api/admin/customers').set('authorization', admin).send({ name: 'Meena', phone: '9848123456' });
      assert.equal(res.status, 403);
    });

    it('shows the detail with addresses; edits are logged; blocking logs her out at once', async () => {
      const priya = await customerLogin();
      await request(app).post('/api/me/addresses').set('authorization', priya.token).send(homeAddress).expect(201);
      const admin = await adminToken();

      const detail = await request(app).get(`/api/admin/customers/${priya.id}`).set('authorization', admin).expect(200);
      assert.equal(detail.body.data.status, 'active');
      assert.equal(detail.body.data.addresses.length, 1);
      assert.equal(detail.body.data.addresses[0].line1, 'Pearl Plaza, Road No. 36');

      const edit = await request(app).patch(`/api/admin/customers/${priya.id}`).set('authorization', admin).send({ name: 'Priya Sharma', area: 'Banjara Hills' }).expect(200);
      assert.equal(edit.body.message, 'Priya Sharma’s details saved.');
      const log = await prisma.activityLog.findFirstOrThrow({ where: { action: 'customer.update' } });
      assert.equal(log.summary, 'Changed 9876543210’s name to Priya Sharma, area to Banjara Hills');

      const block = await request(app).patch(`/api/admin/customers/${priya.id}`).set('authorization', admin).send({ status: 'blocked' }).expect(200);
      assert.equal(block.body.message, 'Priya Sharma blocked · they can’t log in or book.');
      const after = await request(app).get('/api/me/profile').set('authorization', priya.token).expect(403);
      assert.equal(after.body.message, 'Your account is blocked. Please contact support.');
      await request(app).post('/api/auth/refresh').send({ refreshToken: priya.refresh }).expect(401);
      const otp = await request(app).post('/api/auth/otp/request').send({ phone: '9876543210', app: 'customer' }).expect(403);
      assert.equal(otp.body.message, 'Your account is blocked. Please contact support.');

      const unblock = await request(app).patch(`/api/admin/customers/${priya.id}`).set('authorization', admin).send({ status: 'active' }).expect(200);
      assert.equal(unblock.body.message, 'Priya Sharma unblocked · they can book again.');
      await customerLogin();
    });

    it('a number another customer has cannot be used; an unknown id is a friendly 404', async () => {
      const admin = await adminToken();
      const priya = await customerLogin();
      await customerLogin('9849012345');
      const res = await request(app).patch(`/api/admin/customers/${priya.id}`).set('authorization', admin).send({ phone: '9849012345' });
      assert.equal(res.status, 409);
      const missing = await request(app).get('/api/admin/customers/nope').set('authorization', admin).expect(404);
      assert.equal(missing.body.message, 'We couldn’t find this customer.');
    });
  });
});
