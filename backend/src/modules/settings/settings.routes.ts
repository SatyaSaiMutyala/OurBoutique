import { Router } from 'express';
import { badRequest, invalid } from '../../lib/ApiError.js';
import { Messages } from '../../lib/messages.js';
import { ok } from '../../lib/respond.js';
import { parse } from '../../lib/validate.js';
import { actor, authenticate, requireAccess } from '../../middlewares/auth.js';
import { logActivity } from '../../services/activity.js';
import { platformSettings, saveSettings } from '../../services/settings.js';
import { describeChanges, settingsPatch } from './settings.schemas.js';

/** GET /api/settings — the rules every app shows (advance %, fees, cash on/off, slots…). No login needed. */
export const settingsRoutes = Router();

settingsRoutes.get('/', async (_req, res) => {
  ok(res, await platformSettings());
});

/** /api/admin/settings — admin panel → Settings. */
export const adminSettingsRoutes = Router();

// Every admin: the panel itself needs the switches (delivery partners, the maps key); the apps get the same from /config.
adminSettingsRoutes.get('/', authenticate('admin'), async (_req, res) => {
  ok(res, await platformSettings());
});

adminSettingsRoutes.patch('/', authenticate('admin'), requireAccess('settings', 'edit'), async (req, res) => {
  const patch = parse(settingsPatch, req.body);
  const before = await platformSettings();
  const next = { ...before, ...patch };
  if (next.scratchMin > next.scratchMax) throw invalid({ scratchMin: Messages.scratchRange });
  const { changed, summary } = describeChanges(before, patch);
  if (!changed.length) throw badRequest(Messages.settingsNothing, 'nothing_changed');
  const saved = await saveSettings(Object.fromEntries(changed.map(k => [k, patch[k]])));
  await logActivity(actor(req), { action: 'settings.update', entityType: 'settings', entityId: 'platform', summary });
  const rewardsOnly = changed.every(k => k === 'referralReward' || k === 'scratchMin' || k === 'scratchMax');
  ok(res, saved, rewardsOnly ? Messages.rewardsSaved : Messages.settingsSaved);
});
