import { Router } from 'express';
import { liveConfigOnSave } from './realtime/live.js';
import { tripRoutes } from './modules/trips/trips.routes.js';
import { activityRoutes } from './modules/activity/activity.routes.js';
import { adminsRoutes } from './modules/admins/admins.routes.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { adminBoutiquesRoutes } from './modules/boutiques/admin.routes.js';
import { partnerRoutes } from './modules/boutiques/partner.routes.js';
import { boutiquesRoutes } from './modules/boutiques/public.routes.js';
import { adminAgentRoutes, adminOrderRoutes } from './modules/orders/admin.routes.js';
import { customerOrderRoutes } from './modules/orders/customer.routes.js';
import { partnerAgentRoutes, partnerOrderRoutes } from './modules/orders/partner.routes.js';
import { adminPaymentRoutes, adminRefundRoutes } from './modules/payments/admin.routes.js';
import { partnerDepositRoutes } from './modules/payments/partner.routes.js';
import { adminCustomersRoutes } from './modules/customers/customers.routes.js';
import { meRoutes } from './modules/customers/me.routes.js';
import { devicesRoutes } from './modules/devices/devices.routes.js';
import { healthRoutes } from './modules/health/health.routes.js';
import { notificationsRoutes } from './modules/notifications/notifications.routes.js';
import { adminServicesRoutes, servicesRoutes } from './modules/services/services.routes.js';
import { configRoutes } from './modules/settings/config.routes.js';
import { adminSettingsRoutes, settingsRoutes } from './modules/settings/settings.routes.js';
import { uploadsRoutes } from './modules/uploads/uploads.routes.js';
import { adminDressOrderRoutes, adminDressRoutes } from './modules/dresses/admin.routes.js';
import { adminBroadcastRoutes } from './modules/notifications/admin.routes.js';
import { customerDressOrderRoutes } from './modules/dresses/customer.routes.js';
import { partnerDressOrderRoutes, partnerDressRoutes } from './modules/dresses/partner.routes.js';
import { shopRoutes } from './modules/dresses/public.routes.js';
import { adminMoneyRoutes, adminWalletRoutes, adminWithdrawalRoutes } from './modules/wallet/admin.routes.js';
import { partnerBankRoutes, partnerWalletRoutes } from './modules/wallet/partner.routes.js';
import { adminContentRoutes } from './modules/content/admin.routes.js';
import { adminCouponRoutes } from './modules/offers/admin.routes.js';
import { adminSeoRoutes, seoRoutes } from './modules/seo/seo.routes.js';
import { adminReviewRoutes, boutiqueReviewRoutes, partnerReviewRoutes } from './modules/reviews/reviews.routes.js';

/** Everything under /api. Each phase adds its modules here. */
export const routes = Router();

// Phase 0
routes.use('/health', healthRoutes);
routes.use('/auth', authRoutes);
routes.use('/devices', devicesRoutes);
routes.use('/uploads', uploadsRoutes);
routes.use('/notifications', notificationsRoutes);
routes.use('/admin/activity', activityRoutes);

// Phase 1
routes.use('/config', configRoutes);
routes.use('/settings', settingsRoutes);
routes.use('/services', servicesRoutes);
routes.use('/admin/settings', liveConfigOnSave, adminSettingsRoutes);
routes.use('/admin/services', liveConfigOnSave, adminServicesRoutes);
routes.use('/admin/admins', adminsRoutes);

// Phase 4 (before /me and /partner, which they sit under)
routes.use('/me/orders', customerOrderRoutes);
routes.use('/partner/orders', partnerOrderRoutes);
routes.use('/trips', tripRoutes);
routes.use('/partner/delivery-agents', partnerAgentRoutes);
routes.use('/partner/deposit', partnerDepositRoutes);
routes.use('/admin/orders', adminOrderRoutes);
routes.use('/admin/delivery-agents', adminAgentRoutes);
routes.use('/admin/payments', adminPaymentRoutes);
routes.use('/admin/refunds', adminRefundRoutes);

// Phase 6 (before /partner, which they sit under)
routes.use('/partner/wallet', partnerWalletRoutes);
routes.use('/partner/bank', partnerBankRoutes);
routes.use('/admin/withdrawals', adminWithdrawalRoutes);
routes.use('/admin/wallets', adminWalletRoutes);
routes.use('/admin/money', adminMoneyRoutes);

// Phase 7 (before /me and /partner, which they sit under)
routes.use('/dresses', shopRoutes);
routes.use('/me/dress-orders', customerDressOrderRoutes);
routes.use('/partner/dresses', partnerDressRoutes);
routes.use('/partner/dress-orders', partnerDressOrderRoutes);
routes.use('/admin/dresses', adminDressRoutes);
routes.use('/admin/dress-orders', adminDressOrderRoutes);
routes.use('/admin/broadcasts', adminBroadcastRoutes);

// Phase 9 (before /boutiques and /partner, which they sit under)
routes.use('/boutiques', boutiqueReviewRoutes);
routes.use('/partner/reviews', partnerReviewRoutes);
routes.use('/admin/coupons', liveConfigOnSave, adminCouponRoutes);
routes.use('/admin/content', liveConfigOnSave, adminContentRoutes);
routes.use('/admin/reviews', adminReviewRoutes);

// SEO (the website server reads the same settings)
routes.use('/seo', seoRoutes);
routes.use('/admin/seo', adminSeoRoutes);

// Phase 2
routes.use('/me', meRoutes);
routes.use('/admin/customers', adminCustomersRoutes);

// Phase 3
routes.use('/boutiques', boutiquesRoutes);
routes.use('/partner', partnerRoutes);
routes.use('/admin/boutiques', adminBoutiquesRoutes);
