import { hasTestDb } from '../helpers/env.js';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { after, before, beforeEach, describe, it } from 'node:test';
import sharp from 'sharp';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { prisma } from '../../src/db/prisma.js';
import { hashPassword } from '../../src/lib/crypto.js';
import { logActivity } from '../../src/services/activity.js';
import { notify } from '../../src/services/notify.js';
import { clearTables, migrateTestDatabase } from '../helpers/db.js';

/**
 * Phase 0 against a real MySQL database. Runs only when TEST_DATABASE_URL is set in .env
 * (a separate, throw-away database — its tables are emptied between tests).
 */
const app = createApp();
const skip = hasTestDb ? false : 'set TEST_DATABASE_URL in .env to run the database tests';

async function customerLogin(phone = '9876543210') {
  await request(app).post('/api/auth/otp/request').send({ phone, app: 'customer' }).expect(200);
  const res = await request(app).post('/api/auth/otp/verify').send({ phone, app: 'customer', code: '1234' }).expect(200);
  return res.body.data as { accessToken: string; refreshToken: string; isNew: boolean; account: { id: string; phone: string } };
}

async function adminLogin(role: 'superAdmin' | 'manager' | 'support' = 'superAdmin') {
  const email = `${role.toLowerCase()}@example.com`;
  await prisma.adminUser.create({ data: { name: `Test ${role}`, email, role, passwordHash: await hashPassword('Secret@123') } });
  const res = await request(app).post('/api/auth/admin/login').send({ email, password: 'Secret@123' }).expect(200);
  return res.body.data as { accessToken: string; refreshToken: string; account: { id: string; access: Record<string, string> } };
}

describe('Phase 0 with MySQL', { skip }, () => {
  before(() => migrateTestDatabase());
  beforeEach(() => clearTables());
  after(() => prisma.$disconnect());

  describe('customer OTP login', () => {
    it('sends a code, then signs in a new customer', async () => {
      const sent = await request(app).post('/api/auth/otp/request').send({ phone: '98765 43210', app: 'customer' });
      assert.equal(sent.status, 200);
      assert.equal(sent.body.message, 'We sent a 4-digit code to +91 98765 43210.');
      assert.equal(sent.body.data.testOtp, '1234');

      const res = await request(app).post('/api/auth/otp/verify').send({ phone: '+91 98765-43210', app: 'customer', code: '1234' });
      assert.equal(res.status, 200);
      assert.equal(res.body.data.isNew, true);
      assert.equal(res.body.data.account.phone, '+919876543210');
      assert.equal(res.body.data.account.profileComplete, false);

      const me = await request(app).get('/api/auth/me').set('authorization', `Bearer ${res.body.data.accessToken}`);
      assert.equal(me.status, 200);
      assert.equal(me.body.data.type, 'customer');
    });

    it('signs in the same customer next time', async () => {
      const first = await customerLogin();
      const second = await customerLogin();
      assert.equal(second.isNew, false);
      assert.equal(second.account.id, first.account.id);
    });

    it('counts wrong codes and locks after the limit', async () => {
      await request(app).post('/api/auth/otp/request').send({ phone: '9876543210', app: 'customer' }).expect(200);
      const wrong = await request(app).post('/api/auth/otp/verify').send({ phone: '9876543210', app: 'customer', code: '0000' });
      assert.equal(wrong.status, 400);
      assert.equal(wrong.body.message, 'That code isn’t right. 2 tries left.');
      await request(app).post('/api/auth/otp/verify').send({ phone: '9876543210', app: 'customer', code: '0000' });
      const last = await request(app).post('/api/auth/otp/verify').send({ phone: '9876543210', app: 'customer', code: '0000' });
      assert.equal(last.body.message, 'That code isn’t right. Please ask for a new one.');
      const after = await request(app).post('/api/auth/otp/verify').send({ phone: '9876543210', app: 'customer', code: '1234' });
      assert.equal(after.status, 400);
      assert.equal(after.body.code, 'otp_expired');
    });

    it('uses each code once', async () => {
      await customerLogin();
      const again = await request(app).post('/api/auth/otp/verify').send({ phone: '9876543210', app: 'customer', code: '1234' });
      assert.equal(again.status, 400);
      assert.equal(again.body.message, 'This code has expired. Please ask for a new one.');
    });

    it('limits codes per hour', async () => {
      for (let i = 0; i < 5; i++) await request(app).post('/api/auth/otp/request').send({ phone: '9876543210', app: 'customer' }).expect(200);
      const res = await request(app).post('/api/auth/otp/request').send({ phone: '9876543210', app: 'customer' });
      assert.equal(res.status, 429);
      assert.equal(res.body.message, 'You’ve asked for too many codes. Please try again in an hour.');
      assert.equal(res.headers['retry-after'], '3600');
    });

    it('stops a blocked customer, even with a token from before', async () => {
      const { accessToken, account } = await customerLogin();
      await prisma.customer.update({ where: { id: account.id }, data: { status: 'blocked' } });
      const me = await request(app).get('/api/auth/me').set('authorization', `Bearer ${accessToken}`);
      assert.equal(me.status, 403);
      assert.equal(me.body.message, 'Your account is blocked. Please contact support.');
      const otp = await request(app).post('/api/auth/otp/request').send({ phone: '9876543210', app: 'customer' });
      assert.equal(otp.status, 403);
    });
  });

  describe('partner OTP login', () => {
    it('creates a pending boutique account for a new number (self-signup on)', async () => {
      await request(app).post('/api/auth/otp/request').send({ phone: '9700112233', app: 'partner' }).expect(200);
      const res = await request(app).post('/api/auth/otp/verify').send({ phone: '9700112233', app: 'partner', code: '1234' });
      assert.equal(res.status, 200);
      assert.equal(res.body.data.isNew, true);
      assert.equal(res.body.data.account.status, 'pending');
    });

    it('turns away rejected and blocked boutiques', async () => {
      await prisma.partnerAccount.create({ data: { phone: '+919848012345', status: 'rejected' } });
      const res = await request(app).post('/api/auth/otp/request').send({ phone: '9848012345', app: 'partner' });
      assert.equal(res.status, 403);
      assert.equal(res.body.message, 'Your boutique wasn’t approved. Please contact the My Style Boutique team.');
    });

    it('keeps partner tokens out of the customer world and vice versa', async () => {
      const { accessToken } = await customerLogin();
      const res = await request(app).get('/api/admin/activity').set('authorization', `Bearer ${accessToken}`);
      assert.equal(res.status, 403);
    });
  });

  describe('admin login and roles', () => {
    it('signs in with email and password and gets the role’s module access', async () => {
      const { account } = await adminLogin('manager');
      assert.equal(account.access.boutiques, 'edit');
      assert.equal(account.access.settings, 'view');
      assert.equal(account.access.admins, 'none');
    });

    it('gives the same answer for a wrong email and a wrong password', async () => {
      await adminLogin();
      const wrongPassword = await request(app).post('/api/auth/admin/login').send({ email: 'superadmin@example.com', password: 'nope' });
      const wrongEmail = await request(app).post('/api/auth/admin/login').send({ email: 'who@example.com', password: 'nope' });
      assert.equal(wrongPassword.status, 401);
      assert.deepEqual(wrongPassword.body, wrongEmail.body);
      assert.equal(wrongEmail.body.message, 'Email or password is wrong.');
    });

    it('locks an admin account for 15 minutes after 5 wrong passwords; a new password opens it (Phase 10)', async () => {
      await adminLogin();
      const login = (password: string) => request(app).post('/api/auth/admin/login').send({ email: 'superadmin@example.com', password });
      for (let i = 1; i <= 4; i++) {
        const r = await login('nope');
        assert.equal(r.status, 401);
        assert.equal(r.body.message, 'Email or password is wrong.');
      }
      const fifth = await login('nope');
      assert.equal(fifth.status, 429);
      assert.equal(fifth.body.code, 'login_locked');
      assert.equal(fifth.body.message, 'Too many wrong passwords. Please try again in 15 minutes, or ask a super admin to set a new password.');
      assert.equal(fifth.headers['retry-after'], '900');
      const right = await login('Secret@123');
      assert.equal(right.status, 429, 'even the right password waits while locked');
      // A super admin sets a new password: the lock goes.
      const boss = await adminLogin('manager');
      const owner = await prisma.adminUser.findUniqueOrThrow({ where: { email: 'superadmin@example.com' } });
      await prisma.adminUser.update({ where: { id: boss.account.id }, data: { role: 'superAdmin' } });
      await request(app).patch(`/api/admin/admins/${owner.id}`).set('authorization', `Bearer ${boss.accessToken}`).send({ password: 'Brand-new@123' }).expect(200);
      await login('Brand-new@123').expect(200);
      const after = await prisma.adminUser.findUniqueOrThrow({ where: { id: owner.id } });
      assert.deepEqual([after.failedLogins, after.lockedUntil], [0, null]);
    });

    it('a lock runs out by itself, and a good login clears the count', async () => {
      const { account } = await adminLogin();
      await prisma.adminUser.update({ where: { id: account.id }, data: { failedLogins: 0, lockedUntil: new Date(Date.now() - 1000) } });
      await request(app).post('/api/auth/admin/login').send({ email: 'superadmin@example.com', password: 'nope' }).expect(401);
      const mid = await prisma.adminUser.findUniqueOrThrow({ where: { id: account.id } });
      assert.equal(mid.failedLogins, 1, 'counting starts again after the lock');
      await request(app).post('/api/auth/admin/login').send({ email: 'superadmin@example.com', password: 'Secret@123' }).expect(200);
      assert.equal((await prisma.adminUser.findUniqueOrThrow({ where: { id: account.id } })).failedLogins, 0);
    });

    it('stops a switched-off admin straight away', async () => {
      const { accessToken, account } = await adminLogin();
      await prisma.adminUser.update({ where: { id: account.id }, data: { active: false } });
      const res = await request(app).get('/api/auth/me').set('authorization', `Bearer ${accessToken}`);
      assert.equal(res.status, 403);
      assert.equal(res.body.message, 'This admin account is turned off. Ask a super admin.');
    });

    it('only lets a super admin read the activity log', async () => {
      const support = await adminLogin('support');
      const denied = await request(app).get('/api/admin/activity').set('authorization', `Bearer ${support.accessToken}`);
      assert.equal(denied.status, 403);
      assert.equal(denied.body.message, 'You don’t have access to this. Ask a super admin if you need it.');
    });
  });

  describe('sessions', () => {
    it('rotates the refresh token and refuses the old one', async () => {
      const { refreshToken } = await customerLogin();
      const next = await request(app).post('/api/auth/refresh').send({ refreshToken });
      assert.equal(next.status, 200);
      assert.notEqual(next.body.data.refreshToken, refreshToken);
      const old = await request(app).post('/api/auth/refresh').send({ refreshToken });
      assert.equal(old.status, 401);
      assert.equal(old.body.message, 'Your session has ended. Please log in again.');
    });

    it('logs out this device and drops its push token', async () => {
      const { accessToken, refreshToken } = await customerLogin();
      const auth = { authorization: `Bearer ${accessToken}` };
      await request(app).post('/api/devices').set(auth).send({ token: 'fcm-token-abcdefghij', platform: 'android' }).expect(200);
      await request(app).post('/api/auth/logout').set(auth).send({ refreshToken, deviceToken: 'fcm-token-abcdefghij' }).expect(200);
      assert.equal(await prisma.device.count(), 0);
      const refresh = await request(app).post('/api/auth/refresh').send({ refreshToken });
      assert.equal(refresh.status, 401);
    });

    it('drops the push token at logout even without the access token (the refresh token names the account)', async () => {
      const { accessToken, refreshToken } = await customerLogin();
      await request(app).post('/api/devices').set({ authorization: `Bearer ${accessToken}` }).send({ token: 'fcm-token-klmnopqrst', platform: 'ios' }).expect(200);
      // Someone else's (or a made-up) refresh token removes nothing.
      await request(app).post('/api/auth/logout').send({ refreshToken: 'not-a-real-refresh-token-000000', deviceToken: 'fcm-token-klmnopqrst' }).expect(200);
      assert.equal(await prisma.device.count(), 1);
      await request(app).post('/api/auth/logout').send({ refreshToken, deviceToken: 'fcm-token-klmnopqrst' }).expect(200);
      assert.equal(await prisma.device.count(), 0);
    });
  });

  describe('lists, notifications and activity', () => {
    it('pages notifications 15 at a time with search and unread filter', async () => {
      const { accessToken, account } = await customerLogin();
      const auth = { authorization: `Bearer ${accessToken}` };
      for (let i = 1; i <= 17; i++) await notify({ type: 'customer', id: account.id }, { title: `Update ${i}`, body: i === 3 ? 'Your tailor is on the way' : 'Order news' });

      const first = await request(app).get('/api/notifications').set(auth);
      assert.equal(first.body.data.length, 15);
      assert.deepEqual(first.body.meta, { page: 1, limit: 15, total: 17, totalPages: 2 });
      const second = await request(app).get('/api/notifications?page=2').set(auth);
      assert.equal(second.body.data.length, 2);

      const search = await request(app).get('/api/notifications?search=tailor').set(auth);
      assert.equal(search.body.meta.total, 1);

      await request(app).post('/api/notifications/read-all').set(auth).expect(200);
      const unread = await request(app).get('/api/notifications/unread-count').set(auth);
      assert.equal(unread.body.data.unread, 0);
    });

    it('records activity and lets a super admin search it', async () => {
      const { accessToken, account } = await adminLogin();
      await logActivity({ type: 'admin', id: account.id, name: 'Test superAdmin' }, { action: 'boutique.approve', summary: 'Approved Swarna Designers', entityType: 'boutique', entityId: 'swarna-designers' });
      await logActivity({ type: 'admin', id: account.id, name: 'Test superAdmin' }, { action: 'withdrawal.reject', summary: 'Rejected withdrawal W-3108' });
      const res = await request(app).get('/api/admin/activity?search=swarna').set('authorization', `Bearer ${accessToken}`);
      assert.equal(res.status, 200);
      assert.equal(res.body.meta.total, 1);
      assert.equal(res.body.data[0].summary, 'Approved Swarna Designers');
    });
  });

  describe('uploads (local folder now, S3 later)', () => {
    it('resizes a photo to WebP and serves it', async () => {
      const { accessToken } = await customerLogin();
      const png = await sharp({ create: { width: 3000, height: 2000, channels: 3, background: '#C2187E' } }).png().toBuffer();
      const res = await request(app).post('/api/uploads').set('authorization', `Bearer ${accessToken}`).field('purpose', 'reference-photo').attach('file', png, { filename: 'look.png', contentType: 'image/png' });
      assert.equal(res.status, 201);
      assert.equal(res.body.data.mime, 'image/webp');
      assert.equal(res.body.data.width, 1600);
      assert.equal(res.body.data.height, 1067);
      const key = new URL(res.body.data.url).pathname.replace('/uploads/', '');
      assert.ok(existsSync(join(process.env.UPLOAD_DIR!, key)));
      const served = await request(app).get(`/uploads/${key}`);
      assert.equal(served.status, 200);
    });

    it('refuses the wrong purpose and the wrong file type', async () => {
      const { accessToken } = await customerLogin();
      const auth = { authorization: `Bearer ${accessToken}` };
      const png = await sharp({ create: { width: 10, height: 10, channels: 3, background: '#fff' } }).png().toBuffer();
      const banner = await request(app).post('/api/uploads').set(auth).field('purpose', 'banner').attach('file', png, { filename: 'a.png', contentType: 'image/png' });
      assert.equal(banner.status, 403);
      assert.equal(banner.body.message, 'You can’t upload this kind of file here.');
      const text = await request(app).post('/api/uploads').set(auth).field('purpose', 'reference-photo').attach('file', Buffer.from('hello'), { filename: 'a.txt', contentType: 'text/plain' });
      assert.equal(text.status, 415);
    });
  });
});
