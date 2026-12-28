import './helpers/env.js';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { signAccessToken } from '../src/lib/tokens.js';

/** HTTP behaviour that needs no database: routing, validation, auth guards, error format, CORS. */
const app = createApp();

describe('API basics', () => {
  it('reports health', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
  });

  it('answers unknown routes with a friendly message', async () => {
    const res = await request(app).get('/api/nope');
    assert.equal(res.status, 404);
    assert.deepEqual(res.body, { message: 'This page or action doesn’t exist.', code: 'route_not_found' });
  });

  it('answers broken JSON with a friendly message', async () => {
    const res = await request(app).post('/api/auth/otp/request').set('content-type', 'application/json').send('{"phone":');
    assert.equal(res.status, 400);
    assert.equal(res.body.code, 'bad_json');
    assert.equal(res.body.message, 'We couldn’t read that request. Please try again.');
  });

  it('allows the web and admin sites, and mobile apps (no Origin)', async () => {
    const web = await request(app).get('/api/health').set('origin', 'http://localhost:5174');
    assert.equal(web.headers['access-control-allow-origin'], 'http://localhost:5174');
    const other = await request(app).get('/api/health').set('origin', 'https://evil.example');
    assert.equal(other.headers['access-control-allow-origin'], undefined);
  });

  it('sends security headers', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.headers['x-content-type-options'], 'nosniff');
    assert.equal(res.headers['x-powered-by'], undefined);
  });
});

describe('validation messages', () => {
  it('explains a wrong phone number per field', async () => {
    const res = await request(app).post('/api/auth/otp/request').send({ phone: '12345', app: 'customer' });
    assert.equal(res.status, 422);
    assert.equal(res.body.message, 'Please check the highlighted details and try again.');
    assert.equal(res.body.fields.phone, 'Enter a valid 10-digit mobile number.');
  });

  it('explains missing and wrong values without technical words', async () => {
    const res = await request(app).post('/api/auth/otp/verify').send({ app: 'shop', code: '12' });
    assert.equal(res.status, 422);
    assert.deepEqual(res.body.fields, {
      phone: 'Enter a valid 10-digit mobile number.',
      app: 'Please choose one of the options.',
      code: 'Enter the 4-digit code.',
    });
  });

  it('checks the admin login form', async () => {
    const res = await request(app).post('/api/auth/admin/login').send({ email: 'not-an-email', password: '' });
    assert.equal(res.status, 422);
    assert.equal(res.body.fields.email, 'Enter a valid email address.');
    assert.equal(res.body.fields.password, 'Enter your password.');
  });
});

describe('sign-in guards', () => {
  it('asks to log in when there is no token', async () => {
    for (const path of ['/api/auth/me', '/api/notifications', '/api/admin/activity']) {
      const res = await request(app).get(path);
      assert.equal(res.status, 401, path);
      assert.equal(res.body.message, 'Please log in to continue.');
    }
  });

  it('says the session ended for an expired or broken token', async () => {
    const res = await request(app).get('/api/auth/me').set('authorization', 'Bearer abc.def.ghi');
    assert.equal(res.status, 401);
    assert.equal(res.body.code, 'session_expired');
    assert.equal(res.body.message, 'Your session has ended. Please log in again.');
  });

  it('keeps customer and partner tokens out of admin routes', async () => {
    const { token } = signAccessToken({ sub: 'c1', typ: 'customer' });
    const res = await request(app).get('/api/admin/activity').set('authorization', `Bearer ${token}`);
    assert.equal(res.status, 403);
    assert.equal(res.body.code, 'wrong_app');
  });

  it('logs out even without a valid session', async () => {
    const res = await request(app).post('/api/auth/logout').send({});
    assert.equal(res.status, 200);
    assert.equal(res.body.message, 'You’ve been logged out.');
  });

  it('says the server is unreachable when the database is down', { skip: Boolean(process.env.TEST_DATABASE_URL) }, async () => {
    const { token } = signAccessToken({ sub: 'c1', typ: 'customer' });
    const res = await request(app).get('/api/auth/me').set('authorization', `Bearer ${token}`);
    assert.equal(res.status, 503);
    assert.equal(res.body.message, 'We can’t reach our servers right now. Please try again in a moment.');
  });
});
