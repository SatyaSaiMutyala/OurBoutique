/**
 * Phase 10 slow-query check: signs in as the seeded admin, customer and partner, calls every GET
 * list in the API (plain, then with a search and filters), records each SQL query the server runs,
 * and asks MySQL how it would run it (EXPLAIN). A query that reads a big table with no usable index
 * is reported — that is the query that gets slow as orders, payments and notifications grow.
 *
 *   DATABASE_URL=mysql://…/a-seeded-database SEED_ADMIN_PASSWORD=… RECORD_QUERIES=true npx tsx scripts/check-indexes.ts
 *
 * Read-only: it only calls GET routes (and logs in). Use a copy of the database, never the live one.
 */
import 'dotenv/config';
import type { Router } from 'express';
import mariadb from 'mariadb';
import request from 'supertest';

process.env.RECORD_QUERIES = 'true';
process.env.SLOW_QUERY_MS ??= '0';
// Logs in again on every run: no wait between codes for this check.
process.env.OTP_RESEND_SECONDS = '0';

const { createApp } = await import('../src/app.js');
const { prisma, queryListeners } = await import('../src/db/prisma.js');
const { routes } = await import('../src/routes.js');

/** Tables that grow with use; a full scan on these is a problem. Small settings tables are fine. */
const BIG = new Set([
  'orders', 'order_items', 'order_events', 'payments', 'refunds', 'wallet_entries', 'withdrawals', 'notifications', 'activity_logs',
  'customers', 'customer_addresses', 'sessions', 'otp_codes', 'devices', 'uploads', 'dress_orders', 'dress_order_lines', 'dresses',
  'reward_entries', 'scratch_cards', 'saved_boutiques', 'boutique_photos',
]);
// `boutiques` stays small (hundreds), so a scan there is fine and isn't reported.

type Layer = { rawPath?: string; route?: { path: string; methods: Record<string, boolean> }; handle: { stack?: Layer[] } };
function listRoutes(): string[] {
  const out: string[] = [];
  const walk = (layers: Layer[], base: string) => {
    for (const l of layers) {
      if (l.route) {
        if (l.route.methods.get && !l.route.path.includes(':')) out.push(`/api${base}${l.route.path === '/' ? '' : l.route.path}`);
      } else if (l.handle.stack) walk(l.handle.stack, `${base}${l.rawPath && l.rawPath !== '/' ? l.rawPath : ''}`);
    }
  };
  walk((routes as unknown as Router & { stack: Layer[] }).stack, '');
  return [...new Set(out)];
}

const app = createApp();
const seen = new Map<string, { sql: string; params: unknown[]; from: string }>();
let current = '';
queryListeners.add(q => {
  if (!/^\s*SELECT/i.test(q.query) || seen.has(q.query)) return;
  let params: unknown[] = [];
  try {
    params = JSON.parse(q.params) as unknown[];
  } catch {
    /* no params */
  }
  seen.set(q.query, { sql: q.query, params, from: current });
});

async function otpLogin(phone: string, appName: 'customer' | 'partner') {
  await request(app).post('/api/auth/otp/request').send({ phone, app: appName });
  const r = await request(app).post('/api/auth/otp/verify').send({ phone, app: appName, code: process.env.TEST_OTP ?? '1234' });
  return r.body.data?.accessToken as string | undefined;
}

const password = process.env.SEED_ADMIN_PASSWORD;
if (!password) throw new Error('Set SEED_ADMIN_PASSWORD (the seeded admins log in with it).');
const admin = (await request(app).post('/api/auth/admin/login').send({ email: 'admin@mystyleboutique.in', password })).body.data?.accessToken as string | undefined;
const customer = await otpLogin('9876543210', 'customer');
const partner = await otpLogin('9848012345', 'partner');
if (!admin || !customer || !partner) throw new Error('Could not log in as the seeded admin, customer (9876543210) and partner (9848012345). Seed the database first.');

const tokenFor = (path: string) => (path.startsWith('/api/admin') ? admin : path.startsWith('/api/me') || path === '/api/notifications' ? customer : path.startsWith('/api/partner') ? partner : undefined);
const VARIANTS = ['', '?search=pri', '?page=2&sort=-createdAt', '?status=delivered&from=2026-01-01&to=2026-12-31'];

const timings: { route: string; ms: number; status: number }[] = [];
const paths = listRoutes();
for (const path of paths) {
  for (const v of VARIANTS) {
    current = `GET ${path}${v}`;
    const r = request(app).get(`${path}${v}`);
    const t = tokenFor(path);
    const res = await (t ? r.set('authorization', `Bearer ${t}`) : r);
    const ms = Number(/dur=([\d.]+)/.exec(String(res.headers['server-timing'] ?? ''))?.[1] ?? 0);
    timings.push({ route: current, ms, status: res.status });
  }
}
current = '';

const u = new URL(process.env.DATABASE_URL!);
const conn = await mariadb.createConnection({ host: u.hostname, port: Number(u.port || 3306), user: decodeURIComponent(u.username), password: decodeURIComponent(u.password), database: u.pathname.slice(1) });
type Plan = { table: string | null; type: string | null; possible_keys: string | null; key: string | null; rows: number | bigint | null; Extra: string | null };
const problems: string[] = [];
/** Admin search boxes look anywhere in a word (LIKE '%…%'): no index can help, and that's fine for an admin search. */
const searchScans = new Set<string>();
for (const q of seen.values()) {
  let plan: Plan[];
  try {
    plan = (await conn.query(`EXPLAIN ${q.sql}`, q.params)) as Plan[];
  } catch {
    continue; // a statement EXPLAIN can't take (rare); skip it
  }
  for (const row of plan) {
    const table = row.table?.replace(/`/g, '') ?? '';
    if (!BIG.has(table)) continue;
    if (row.type === 'ALL' && !row.possible_keys) {
      if (/LIKE CONCAT\('%'/.test(q.sql)) {
        searchScans.add(`${table} (${q.from})`);
        continue;
      }
      problems.push(`${table}: full scan, no index can help\n    from ${q.from}\n    ${q.sql.slice(0, 300)}`);
    }
  }
}
await conn.end();
await prisma.$disconnect();

console.info(`Checked ${seen.size} different SELECT queries from ${paths.length} GET routes.`);
const slowest = [...timings].sort((a, b) => b.ms - a.ms).slice(0, 5);
console.info(`Slowest answers: ${slowest.map(t => `${t.route} ${t.ms.toFixed(0)} ms`).join(' · ')}`);
const failed = timings.filter(t => t.status >= 500);
if (failed.length) {
  console.info(`Server errors: ${failed.map(t => `${t.route} → ${t.status}`).join(', ')}`);
  process.exitCode = 1;
}
if (searchScans.size) console.info(`Search boxes that read the whole table (expected; fine until ~100k rows): ${[...searchScans].join(', ')}`);
if (problems.length) {
  console.info(`\n${problems.length} query plan(s) to look at:\n`);
  console.info([...new Set(problems)].join('\n\n'));
  process.exitCode = 1;
} else {
  console.info('Every query on a big table can use an index.');
}
