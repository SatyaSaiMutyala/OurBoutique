/* GENERATED from shared/contract — do not edit here. Run `node scripts/sync-contract.mjs`. */
/**
 * LIVE CONFIG — the admin's settings and services, as every app uses them.
 *
 *   GET /api/config → { settings, services, coupons, content, seo }   (no login needed; one call when the app opens,
 *                                                  again on pull-to-refresh / when a screen is reopened)
 *   applyAppConfig(data)                          → PLATFORM_SETTINGS, ADVANCE_PCT, SERVICES, … now hold
 *                                                  the admin's values for every helper in this contract.
 *
 * Until the first answer (or when the server can't be reached) the defaults stay in place.
 */
import { setAppContent, type AppContent } from './content';
import { setCoupons, type Coupon } from './coupons';
import { setPricingSettings } from './pricing';
import { setSeoConfig, type SeoConfig } from './seo';
import { setServices, type ServiceDef } from './services';
import { PLATFORM_SETTINGS, REWARD_SETTINGS, type AppSettings } from './settings';

export type AppConfig = {
  settings: AppSettings;
  services: (ServiceDef & { image?: string | null })[];
  /** Coupons customers can use now (Phase 9). */
  coupons?: Coupon[];
  /** Banners, shop categories, looks, popular searches, FAQs, support, policies (Phase 9). */
  content?: AppContent;
  /** The website's titles, descriptions and Google tools (admin → SEO). */
  seo?: SeoConfig;
};

let version = 0;
/** Goes up by one each time new values are applied (apps use it to re-render). */
export const configVersion = () => version;

export function applyAppConfig(config: AppConfig) {
  const { referralReward, scratchMin, scratchMax, ...platform } = config.settings;
  const { visitSlots, ...rules } = platform;
  Object.assign(PLATFORM_SETTINGS, rules);
  // In place, so a list that points at PLATFORM_SETTINGS.visitSlots stays current.
  PLATFORM_SETTINGS.visitSlots.splice(0, PLATFORM_SETTINGS.visitSlots.length, ...visitSlots);
  Object.assign(REWARD_SETTINGS, { referralReward, scratchMin, scratchMax });
  setPricingSettings(PLATFORM_SETTINGS);
  setServices(config.services);
  if (config.coupons) setCoupons(config.coupons);
  if (config.content) setAppContent(config.content);
  if (config.seo) setSeoConfig(config.seo);
  version += 1;
}
