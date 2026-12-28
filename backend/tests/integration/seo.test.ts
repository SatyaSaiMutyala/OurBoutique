import { hasTestDb } from '../helpers/env.js';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, beforeEach, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { prisma } from '../../src/db/prisma.js';
import { hashPassword } from '../../src/lib/crypto.js';
import { forgetSeo } from '../../src/services/seo.js';
import { createSiteApp } from '../../src/site/site.js';
import { clearTables, migrateTestDatabase } from '../helpers/db.js';

/** SEO management (admin → SEO) and the website server that puts it in every page. */
const app = createApp();
const skip = hasTestDb ? false : 'set TEST_DATABASE_URL in .env to run the database tests';

/** A built website like web/dist. */
function fakeDist() {
  const dir = mkdtempSync(join(tmpdir(), 'ourboutique-site-'));
  mkdirSync(join(dir, 'assets'));
  writeFileSync(join(dir, 'assets', 'index-abc123.js'), 'console.log("site")');
  writeFileSync(join(dir, 'favicon.svg'), '<svg/>');
  writeFileSync(
    join(dir, 'index.html'),
    `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta
      name="description"
      content="The built-in description."
    />
    <title>My Style Boutique · Tailors at your doorstep</title>
    <script type="module" crossorigin src="/assets/index-abc123.js"></script>
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>
`,
  );
  return dir;
}

async function adminToken(role: 'superAdmin' | 'manager' | 'support' = 'superAdmin') {
  const email = `${role.toLowerCase()}@example.com`;
  await prisma.adminUser.create({ data: { name: `Test ${role}`, email, role, passwordHash: await hashPassword('Secret@1234') } });
  const res = await request(app).post('/api/auth/admin/login').send({ email, password: 'Secret@1234' }).expect(200);
  return `Bearer ${res.body.data.accessToken}`;
}

async function addBoutique(id: string, name: string, status: 'active' | 'pending' = 'active', extra: Record<string, unknown> = {}) {
  const partner = await prisma.partnerAccount.create({ data: { phone: `+9190000${String(Math.floor(Math.random() * 99999)).padStart(5, '0')}`, name: 'Owner', status } });
  return prisma.boutique.create({
    data: {
      id,
      code: `TLR${Math.floor(1000 + Math.random() * 8999)}`,
      partnerId: partner.id,
      name,
      ownerName: 'Owner',
      tagline: 'Blouse specialist',
      address: 'Road No. 10',
      area: 'Jubilee Hills',
      pincode: '500033',
      latitude: 17.43,
      longitude: 78.41,
      tags: ['Maggam', 'Bridal'],
      closedOn: ['Sun'],
      rating: 4.8,
      reviewsCount: 120,
      image: 'https://cdn.example.com/sri-vani.jpg',
      ...extra,
    },
  });
}

async function addDress(id: string, boutiqueId: string, extra: Record<string, unknown> = {}) {
  return prisma.dress.create({
    data: { id, boutiqueId, name: 'Pink Embroidered Kurti', categoryId: 'kurtis', vendorPrice: 1000, mrp: 1500, sizes: ['M'], stock: 3, fabric: 'Cotton silk', description: 'Hand embroidered.', photos: [{ url: 'https://cdn.example.com/kurti.jpg', uploadId: 'u1' }], ...extra },
  });
}

describe('SEO with MySQL', { skip }, () => {
  before(() => migrateTestDatabase());
  beforeEach(() => clearTables());
  after(() => prisma.$disconnect());

  describe('admin → SEO', () => {
    it('starts from the defaults; anyone can read it; a super admin saves the general settings and a page', async () => {
      const pub = await request(app).get('/api/seo').expect(200);
      assert.equal(pub.body.data.settings.siteName, 'My Style Boutique');
      assert.equal(pub.body.data.settings.allowIndexing, true);
      assert.equal(pub.body.data.pages.search.noindex, true);
      assert.equal(pub.body.data.pages.home.title, '');

      const token = await adminToken();
      const res = await request(app)
        .patch('/api/admin/seo')
        .set('authorization', token)
        .send({
          settings: { siteUrl: 'https://www.mystyleboutique.in/', googleVerification: '<meta name="google-site-verification" content="abcDEF123_xyz-987" />', analyticsId: 'g-ab12cd34ef' },
          pages: { home: { title: 'Tailors at home in Hyderabad', description: 'Book a tailor who comes home.', image: '', noindex: false } },
        });
      assert.equal(res.status, 200);
      assert.equal(res.body.message, 'SEO saved · Google sees it the next time it visits; shared links show it now.');
      assert.equal(res.body.data.settings.siteUrl, 'https://www.mystyleboutique.in');
      assert.equal(res.body.data.settings.googleVerification, 'abcDEF123_xyz-987');
      assert.equal(res.body.data.settings.analyticsId, 'G-AB12CD34EF');
      assert.equal(res.body.data.pages.home.title, 'Tailors at home in Hyderabad');
      const log = await prisma.activityLog.findFirstOrThrow({ where: { action: 'seo.update' } });
      assert.equal(log.summary, 'Changed SEO: Website address, Google Search Console code, Google Analytics ID, Home page');

      const again = await request(app).patch('/api/admin/seo').set('authorization', token).send({ settings: { siteUrl: 'https://www.mystyleboutique.in' } });
      assert.equal(again.status, 400);
      assert.equal(again.body.message, 'Nothing to save — change something first.');
    });

    it('friendly messages for wrong values', async () => {
      const token = await adminToken();
      const res = await request(app)
        .patch('/api/admin/seo')
        .set('authorization', token)
        .send({ settings: { siteUrl: 'http://mysite', analyticsId: 'UA-123', robotsExtra: 'Block everything', defaultDescription: 'Too short' } });
      assert.equal(res.status, 422);
      assert.equal(res.body.fields['settings.siteUrl'], 'Enter the website address like https://www.mystyleboutique.in (https, no page after it).');
      assert.equal(res.body.fields['settings.analyticsId'], 'Enter the Google Analytics ID like G-AB12CD34EF.');
      assert.equal(res.body.fields['settings.robotsExtra'], 'Each line must start with User-agent:, Allow:, Disallow:, Crawl-delay:, Sitemap: or #.');
      assert.equal(res.body.fields['settings.defaultDescription'], 'Write at least 50 letters · Google shows about 150.');
    });

    it('support can look but not change; a manager can change', async () => {
      const support = await adminToken('support');
      await request(app).get('/api/admin/seo').set('authorization', support).expect(200);
      const denied = await request(app).patch('/api/admin/seo').set('authorization', support).send({ settings: { allowIndexing: false } });
      assert.equal(denied.status, 403);
      const manager = await adminToken('manager');
      await request(app).patch('/api/admin/seo').set('authorization', manager).send({ settings: { allowIndexing: false } }).expect(200);
    });

    it('redirects: added, checked for circles and reserved pages, listed 15 a page, deleted', async () => {
      const token = await adminToken();
      const add = await request(app).post('/api/admin/seo/redirects').set('authorization', token).send({ from: 'https://old.site/Old-Boutique/', to: '/boutiques/sri-vani' });
      assert.equal(add.status, 201);
      assert.equal(add.body.data.from, '/old-boutique');
      assert.equal(add.body.data.permanent, true);
      assert.equal(add.body.message, '/old-boutique now sends people on to its new address.');

      const taken = await request(app).post('/api/admin/seo/redirects').set('authorization', token).send({ from: '/old-boutique', to: '/shop' });
      assert.equal(taken.status, 409);
      assert.equal(taken.body.message, '/old-boutique already has a redirect · edit that one instead.');

      const circle = await request(app).post('/api/admin/seo/redirects').set('authorization', token).send({ from: '/boutiques/sri-vani', to: '/old-boutique' });
      assert.equal(circle.status, 400);
      assert.equal(circle.body.message, '/old-boutique already sends people back here · that would go round in circles.');

      const reserved = await request(app).post('/api/admin/seo/redirects').set('authorization', token).send({ from: '/orders/MB1024', to: '/' });
      assert.equal(reserved.status, 422);
      assert.equal(reserved.body.fields.from, 'This address belongs to the app (account, orders, cart…) and can’t be redirected.');

      for (let i = 0; i < 16; i++) await prisma.seoRedirect.create({ data: { fromPath: `/old-${i}`, toPath: '/shop' } });
      const list = await request(app).get('/api/admin/seo/redirects').set('authorization', token).expect(200);
      assert.equal(list.body.data.length, 15);
      assert.equal(list.body.meta.total, 17);
      const found = await request(app).get('/api/admin/seo/redirects?search=boutique').set('authorization', token).expect(200);
      assert.equal(found.body.data.length, 1);

      const edit = await request(app).patch(`/api/admin/seo/redirects/${add.body.data.id}`).set('authorization', token).send({ permanent: false });
      assert.equal(edit.status, 200);
      assert.equal(edit.body.data.permanent, false);
      const del = await request(app).delete(`/api/admin/seo/redirects/${add.body.data.id}`).set('authorization', token).expect(200);
      assert.equal(del.body.message, 'Redirect for /old-boutique deleted.');
    });

    it('each boutique’s and dress’s Google text: built from its details until the admin writes their own', async () => {
      const token = await adminToken();
      await addBoutique('sri-vani', 'Sri Vani Boutique');
      await addBoutique('new-one', 'New One Tailors', 'pending', { image: 'asset:boutique/new-one' });
      await addDress('kurti-1', 'sri-vani');

      const list = await request(app).get('/api/admin/seo/boutiques').set('authorization', token).expect(200);
      assert.equal(list.body.data.length, 2);
      const sri = list.body.data.find((b: { id: string }) => b.id === 'sri-vani');
      assert.equal(sri.visible, true);
      assert.equal(sri.google.title, 'Sri Vani Boutique · Jubilee Hills — tailor & boutique · My Style Boutique');
      assert.match(sri.google.description, /^Sri Vani Boutique in Jubilee Hills, Hyderabad: Blouse specialist\. Maggam, Bridal\. Rated 4\.8 by 120 customers\./);
      const pending = list.body.data.find((b: { id: string }) => b.id === 'new-one');
      assert.equal(pending.visible, false);
      assert.equal(pending.hasPhoto, false);

      const save = await request(app).patch('/api/admin/seo/boutiques/sri-vani').set('authorization', token).send({ seoTitle: 'Sri Vani — maggam blouses in Jubilee Hills', seoDescription: '' });
      assert.equal(save.status, 200);
      assert.equal(save.body.message, 'Sri Vani Boutique’s Google text saved.');
      const custom = await request(app).get('/api/admin/seo/boutiques?status=custom').set('authorization', token).expect(200);
      assert.equal(custom.body.data.length, 1);
      assert.equal(custom.body.data[0].google.title, 'Sri Vani — maggam blouses in Jubilee Hills · My Style Boutique');
      assert.equal(custom.body.data[0].auto.title, 'Sri Vani Boutique · Jubilee Hills — tailor & boutique · My Style Boutique');

      const dresses = await request(app).get('/api/admin/seo/dresses').set('authorization', token).expect(200);
      // ₹1,000 from the boutique + the default 15% dress commission (what she pays).
      assert.match(dresses.body.data[0].google.title, /^Pink Embroidered Kurti — ₹1,150 · Sri Vani Boutique/);
      await request(app).patch('/api/admin/seo/dresses/kurti-1').set('authorization', token).send({ noindex: true }).expect(200);
      const hidden = await request(app).get('/api/admin/seo/dresses?status=hidden').set('authorization', token).expect(200);
      assert.equal(hidden.body.data.length, 1);
      assert.equal(hidden.body.data[0].google.indexed, false);
    });

    it('the SEO check lists what to fix, most important first', async () => {
      const token = await adminToken();
      await addBoutique('sri-vani', 'Sri Vani Boutique', 'active', { image: null });
      const res = await request(app).get('/api/admin/seo/check').set('authorization', token).expect(200);
      assert.equal(res.body.data.issues[0].level, 'error');
      assert.match(res.body.data.issues[0].text, /^Add the website address/);
      assert.ok(res.body.data.issues.some((i: { text: string }) => i.text === '1 boutique has no uploaded cover photo · their shared links show the share picture instead.'));
      assert.equal(res.body.data.sitemapUrl, null);
    });
  });

  describe('the website server', () => {
    const dist = fakeDist();
    const site = () => createSiteApp({ distDir: dist, cacheMs: 0 }).app;
    const setUrl = async () => {
      const data = { siteName: 'My Style Boutique', defaultDescription: 'Verified neighbourhood tailors who come home, measure you, stitch with care and deliver to your door.', siteUrl: 'https://www.mystyleboutique.in', googleVerification: 'abcDEF123_xyz-987' };
      await prisma.seoSetting.upsert({ where: { id: 'site' }, create: { id: 'site', ...data, pages: {} }, update: data });
      forgetSeo();
    };

    it('a boutique’s page carries its own title, description, preview, canonical and rich data', async () => {
      await setUrl();
      await addBoutique('sri-vani', 'Sri Vani <Boutique>');
      const res = await request(site()).get('/boutiques/sri-vani?tab=photos').expect(200);
      assert.match(res.text, /<title>Sri Vani &lt;Boutique&gt; · Jubilee Hills — tailor &amp; boutique · My Style Boutique<\/title>/);
      assert.doesNotMatch(res.text, /The built-in description/);
      assert.match(res.text, /<link rel="canonical" href="https:\/\/www.mystyleboutique.in\/boutiques\/sri-vani" \/>/);
      assert.match(res.text, /<meta property="og:image" content="https:\/\/cdn.example.com\/sri-vani.jpg" \/>/);
      assert.match(res.text, /<meta name="google-site-verification" content="abcDEF123_xyz-987" \/>/);
      assert.match(res.text, /<meta name="robots" content="index,follow" \/>/);
      const ld = [...res.text.matchAll(/<script type="application\/ld\+json" data-seo="ld">(.*?)<\/script>/g)].map(m => JSON.parse(m[1]!));
      const store = ld.find(o => o['@type'] === 'ClothingStore');
      assert.equal(store.name, 'Sri Vani <Boutique>');
      assert.equal(store.aggregateRating.reviewCount, 120);
      assert.deepEqual(store.openingHoursSpecification[0].dayOfWeek, ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']);
      assert.equal(store.openingHoursSpecification[0].closes, '20:00');
      assert.ok(ld.some(o => o['@type'] === 'BreadcrumbList'));
      // "</script>" in a name can't break out of the JSON.
      assert.doesNotMatch(res.text, /"name":"Sri Vani <Boutique>"/);
      assert.match(res.text, /<div id="root"><main data-seo="fallback"><h1>Sri Vani &lt;Boutique&gt;<\/h1>/);
      assert.match(res.text, /<script type="application\/json" id="seo-config" data-path="\/boutiques\/sri-vani">/);
      assert.equal(res.headers['content-security-policy']?.includes('https://maps.googleapis.com'), true);
    });

    it('a dress page is a Product with its price; a boutique not live, or kept out, answers properly', async () => {
      await setUrl();
      await addBoutique('sri-vani', 'Sri Vani Boutique');
      await addBoutique('waiting', 'Waiting Tailors', 'pending');
      await addDress('kurti-1', 'sri-vani');
      const dress = await request(site()).get('/shop/product/kurti-1').expect(200);
      const product = [...dress.text.matchAll(/<script type="application\/ld\+json" data-seo="ld">(.*?)<\/script>/g)].map(m => JSON.parse(m[1]!)).find(o => o['@type'] === 'Product');
      assert.equal(product.offers.price, 1150);
      assert.equal(product.offers.priceCurrency, 'INR');
      assert.equal(product.offers.availability, 'https://schema.org/InStock');

      const notLive = await request(site()).get('/boutiques/waiting').expect(404);
      assert.match(notLive.text, /<meta name="robots" content="noindex,follow" \/>/);
      await request(site()).get('/no-such-page').expect(404);

      await prisma.boutique.update({ where: { id: 'sri-vani' }, data: { seoNoindex: true } });
      const kept = await request(site()).get('/boutiques/sri-vani').expect(200);
      assert.equal(kept.headers['x-robots-tag'], 'noindex, follow');
      const mine = await request(site()).get('/account/orders').expect(200);
      assert.match(mine.text, /<meta name="robots" content="noindex,nofollow" \/>/);
    });

    it('robots.txt and sitemap.xml follow the admin’s settings', async () => {
      const noUrl = await request(site()).get('/sitemap.xml');
      assert.equal(noUrl.status, 404);
      await setUrl();
      await addBoutique('sri-vani', 'Sri Vani Boutique');
      await addBoutique('hidden-one', 'Hidden One', 'active', { seoNoindex: true });
      await addDress('kurti-1', 'sri-vani');
      const robots = await request(site()).get('/robots.txt').expect(200);
      assert.match(robots.text, /^User-agent: \*\nAllow: \/\nDisallow: \/book\n/);
      assert.match(robots.text, /Sitemap: https:\/\/www.mystyleboutique.in\/sitemap.xml\n$/);
      const map = await request(site()).get('/sitemap.xml').expect(200);
      assert.match(map.headers['content-type'] ?? '', /application\/xml/);
      assert.match(map.text, /<loc>https:\/\/www.mystyleboutique.in\/boutiques\/sri-vani<\/loc>/);
      assert.match(map.text, /<loc>https:\/\/www.mystyleboutique.in\/shop\/product\/kurti-1<\/loc>/);
      assert.match(map.text, /<loc>https:\/\/www.mystyleboutique.in\/shop\/category\/all<\/loc>/);
      assert.doesNotMatch(map.text, /hidden-one/);
      assert.doesNotMatch(map.text, /\/search</);

      await prisma.seoSetting.update({ where: { id: 'site' }, data: { allowIndexing: false } });
      forgetSeo();
      const off = await request(site()).get('/robots.txt').expect(200);
      assert.equal(off.text, 'User-agent: *\nDisallow: /\n');
    });

    it('redirects send old addresses on (keeping the query) and count the visits; built files are cached', async () => {
      await prisma.seoRedirect.create({ data: { fromPath: '/old-boutique', toPath: '/boutiques/sri-vani' } });
      await prisma.seoRedirect.create({ data: { fromPath: '/sale', toPath: '/festive', permanent: false } });
      const res = await request(site()).get('/Old-Boutique/?utm_source=insta').expect(301);
      assert.equal(res.headers.location, '/boutiques/sri-vani?utm_source=insta');
      await request(site()).get('/sale').expect(302);
      await new Promise(r => setTimeout(r, 50));
      const row = await prisma.seoRedirect.findUniqueOrThrow({ where: { fromPath: '/old-boutique' } });
      assert.equal(row.hits, 1);

      const asset = await request(site()).get('/assets/index-abc123.js').expect(200);
      assert.match(asset.headers['cache-control'] ?? '', /immutable/);
      await request(site()).get('/assets/missing.js').expect(404);
      await request(site()).get('/favicon.svg').expect(200);
      const raw = await request(site()).get('/index.html').expect(301);
      assert.equal(raw.headers.location, '/');
    });
  });
});
