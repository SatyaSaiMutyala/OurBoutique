import { Router } from 'express';
import type { AppContent, ContentSection } from '../../contract/index.js';
import { badRequest } from '../../lib/ApiError.js';
import { Messages } from '../../lib/messages.js';
import { ok } from '../../lib/respond.js';
import { parse } from '../../lib/validate.js';
import { actor, authenticate, requireAccess } from '../../middlewares/auth.js';
import { logActivity } from '../../services/activity.js';
import { appContent, saveContentSection } from '../../services/content.js';
import { sectionParam, sectionSchemas } from './content.schemas.js';

/**
 * /api/admin/content — what customers and boutiques read in the apps: banners, shop categories, looks,
 * popular searches, FAQs, support contacts and policies. One section saved at a time; the apps get it
 * with their next GET /api/config (opening, coming back, pull to refresh).
 */
export const adminContentRoutes = Router();

const SECTION_NAMES: Record<ContentSection, string> = {
  banners: 'Banners',
  shopCategories: 'Shop categories',
  looks: 'Looks',
  popularSearches: 'Popular searches',
  faqs: 'FAQs',
  support: 'Support contacts',
  policies: 'Policies',
};

adminContentRoutes.get('/', authenticate('admin'), requireAccess('content'), async (_req, res) => {
  ok(res, await appContent());
});

adminContentRoutes.put('/:section', authenticate('admin'), requireAccess('content', 'edit'), async (req, res) => {
  const { section } = parse(sectionParam, req.params);
  const value = parse(sectionSchemas[section], req.body) as AppContent[typeof section];
  const before = await appContent();
  if (JSON.stringify(before[section]) === JSON.stringify(value)) throw badRequest(Messages.contentNothing, 'no_change');
  const content = await saveContentSection(section, value);
  await logActivity(actor(req), { action: 'content.update', entityType: 'content', entityId: section, summary: `Changed ${SECTION_NAMES[section]} in App content` });
  ok(res, content, Messages.contentSaved(SECTION_NAMES[section]));
});
