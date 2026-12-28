import './helpers/env.js';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Router } from 'express';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { envProblems } from '../src/config/env.js';
import { signAccessToken } from '../src/lib/tokens.js';
import { routes } from '../src/routes.js';

/**
 * Phase 10 security review, kept as a test: every route the API has is listed from the router itself,
 * so a new route that forgets its login check fails here. Needs no database (the guards answer first).
 */
const app = createApp();

type Endpoint = { method: string; path: string };
type Layer = { rawPath?: string; route?: { path: string; methods: Record<string, boolean> }; handle: { stack?: Layer[] } };

function endpoints(): Endpoint[] {
  const out: Endpoint[] = [];
  const walk = (layers: Layer[], base: string) => {
    for (const layer of layers) {
      if (layer.route) {
        for (const method of Object.keys(layer.route.methods)) {
          out.push({ method, path: `/api${base}${layer.route.path === '/' ? '' : layer.route.path}`.replace(/:[A-Za-z]+/g, 'x') });
        }
      } else if (layer.handle.stack) {
        // A router mounted inside a router.
        walk(layer.handle.stack, `${base}${layer.rawPath && layer.rawPath !== '/' ? layer.rawPath : ''}`);
      }
    }
  };
  walk((routes as unknown as Router & { stack: Layer[] }).stack, '');
  return out;
}

const ALL = endpoints();
const under = (prefix: string) => ALL.filter(e => e.path === `/api${prefix}` || e.path.startsWith(`/api${prefix}/`));
const call = (e: Endpoint, token?: string) => {
  const r = (request(app) as unknown as Record<string, (p: string) => request.Test>)[e.method]!(e.path);
  return token ? r.set('authorization', `Bearer ${token}`) : r;
};
const token = (typ: 'customer' | 'partner' | 'admin') => signAccessToken({ sub: `no-such-${typ}`, typ, ...(typ === 'admin' ? { role: 'superAdmin' as const } : {}) }).token;

/** Routes anyone may call (the apps load these before login). */
const PUBLIC = [
  'GET /api/health', 'GET /api/health/ready',
  'POST /api/auth/otp/request', 'POST /api/auth/otp/verify', 'POST /api/auth/admin/login', 'POST /api/auth/refresh', 'POST /api/auth/logout',
  'GET /api/config', 'GET /api/settings', 'GET /api/services', 'GET /api/seo',
  'GET /api/boutiques', 'GET /api/boutiques/x', 'GET /api/boutiques/x/reviews',
  'GET /api/dresses', 'GET /api/dresses/x',
];

describe('every route is protected (Phase 10)', () => {
  it('finds the routes (sanity)', () => {
    assert.ok(ALL.length > 150, `only ${ALL.length} routes found`);
    assert.ok(under('/admin').length > 70);
  });

  it('nothing outside the public list answers without a login', async () => {
    const open: string[] = [];
    for (const e of ALL) {
      const id = `${e.method.toUpperCase()} ${e.path}`;
      if (PUBLIC.includes(id)) continue;
      const res = await call(e);
      if (res.status !== 401) open.push(`${id} → ${res.status}`);
    }
    assert.deepEqual(open, []);
  });

  it('admin routes refuse customer and partner tokens', async () => {
    const wrong: string[] = [];
    for (const e of under('/admin')) {
      for (const typ of ['customer', 'partner'] as const) {
        const res = await call(e, token(typ));
        if (res.status !== 403) wrong.push(`${e.method.toUpperCase()} ${e.path} (${typ}) → ${res.status}`);
      }
    }
    assert.deepEqual(wrong, []);
  });

  it('customer routes refuse partner and admin tokens; partner routes refuse customer and admin tokens', async () => {
    const wrong: string[] = [];
    const check = async (list: Endpoint[], typs: ('customer' | 'partner' | 'admin')[]) => {
      for (const e of list) {
        for (const typ of typs) {
          const res = await call(e, token(typ));
          if (res.status !== 403) wrong.push(`${e.method.toUpperCase()} ${e.path} (${typ}) → ${res.status}`);
        }
      }
    };
    await check(under('/me'), ['partner', 'admin']);
    await check(under('/partner'), ['customer', 'admin']);
    assert.deepEqual(wrong, []);
  });

  it('sends the security headers and no framework banner', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.headers['x-powered-by'], undefined);
    assert.equal(res.headers['x-content-type-options'], 'nosniff');
    assert.ok(res.headers['strict-transport-security']);
    assert.ok(res.headers['content-security-policy']);
  });
});

describe('request ids and timing (Phase 10)', () => {
  it('gives every answer an id and its time; keeps a sane id from nginx, replaces a strange one', async () => {
    const a = await request(app).get('/api/health');
    assert.match(String(a.headers['x-request-id']), /^[0-9a-f-]{36}$/);
    assert.match(String(a.headers['server-timing']), /^app;dur=\d+(\.\d)?$/);
    const b = await request(app).get('/api/nope').set('x-request-id', 'nginx-1234abcd');
    assert.equal(b.headers['x-request-id'], 'nginx-1234abcd');
    assert.equal(b.status, 404);
    const c = await request(app).get('/api/health').set('x-request-id', '<script>alert(1)</script>');
    assert.notEqual(c.headers['x-request-id'], '<script>alert(1)</script>');
  });
});

describe('production settings (Phase 10)', () => {
  const good = {
    NODE_ENV: 'production',
    DATABASE_URL: 'mysql://app:secret@db.internal:3306/ourboutique',
    JWT_ACCESS_SECRET: 'q'.repeat(20) + 'Zx9'.repeat(12),
    CORS_ORIGINS: 'https://mystyleboutique.in,https://admin.mystyleboutique.in',
    PUBLIC_BASE_URL: 'https://api.mystyleboutique.in',
    OTP_DRIVER: 'provider',
    PAYMENTS_DRIVER: 'razorpay',
    RAZORPAY_KEY_ID: 'rzp_live_x',
    RAZORPAY_KEY_SECRET: 'secret',
    RAZORPAY_WEBHOOK_SECRET: 'whsec',
  };

  it('accepts a proper live setup', () => {
    assert.deepEqual(envProblems(good), []);
  });

  it('refuses the example secret, localhost or http sites and an http public URL', () => {
    const problems = envProblems({ ...good, JWT_ACCESS_SECRET: 'replace-with-at-least-32-random-characters', CORS_ORIGINS: 'http://localhost:5173', PUBLIC_BASE_URL: 'http://localhost:5000' });
    assert.ok(problems.some(p => p.startsWith('JWT_ACCESS_SECRET')));
    assert.ok(problems.some(p => p.startsWith('CORS_ORIGINS') && /localhost/.test(p)));
    assert.ok(problems.some(p => p.startsWith('PUBLIC_BASE_URL')));
    assert.ok(envProblems({ ...good, CORS_ORIGINS: '*' }).some(p => p.startsWith('CORS_ORIGINS')));
  });

  it('leaves a laptop setup alone', () => {
    assert.deepEqual(envProblems({ DATABASE_URL: 'mysql://root:@localhost:3306/ourboutique', JWT_ACCESS_SECRET: 'replace-with-at-least-32-random-characters' }), []);
  });
});
