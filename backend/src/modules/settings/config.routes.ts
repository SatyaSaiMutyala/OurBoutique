import { Router } from 'express';
import { istDate } from '../../contract/index.js';
import { prisma } from '../../db/prisma.js';
import { ok } from '../../lib/respond.js';
import { appContent } from '../../services/content.js';
import { seoConfig } from '../../services/seo.js';
import { platformSettings } from '../../services/settings.js';
import { couponOf } from '../orders/orders.service.js';
import { listServices } from '../services/services.service.js';

/**
 * GET /api/config — everything the website and apps need to start, in one call (no login):
 * the admin's settings, the active services with their types and design levels, the coupons customers
 * can use today, the app content (banners, shop categories, looks, FAQs, support, policies…) and the
 * website's SEO (titles, descriptions, Google tools).
 * The apps call it when they open and on pull-to-refresh — never on a timer.
 */
export const configRoutes = Router();

configRoutes.get('/', async (_req, res) => {
  const today = istDate(new Date());
  const [settings, services, coupons, content, seo] = await Promise.all([
    platformSettings(),
    listServices({ activeOnly: true }),
    prisma.coupon.findMany({ where: { active: true, OR: [{ validTill: null }, { validTill: { gte: today } }] }, orderBy: { createdAt: 'asc' } }),
    appContent(),
    seoConfig(),
  ]);
  ok(res, { settings, services, coupons: coupons.map(couponOf), content, seo });
});
