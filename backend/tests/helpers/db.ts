import { execSync } from 'node:child_process';
import { DEFAULT_COUPONS } from '../../src/contract/index.js';
import { prisma } from '../../src/db/prisma.js';
import { forgetContent } from '../../src/services/content.js';
import { forgetSeo } from '../../src/services/seo.js';
import { forgetSettings } from '../../src/services/settings.js';

/** Brings the TEST database up to date with every migration (the same SQL that runs on AWS). Never deletes anything. */
export function migrateTestDatabase() {
  execSync('npx prisma migrate deploy', { stdio: 'pipe', env: process.env });
}

/** Empties every table of the TEST database between tests. */
export async function clearTables() {
  forgetSettings();
  forgetContent();
  forgetSeo();
  await prisma.$transaction([
    prisma.seoRedirect.deleteMany(),
    prisma.seoSetting.deleteMany(),
    prisma.rewardEntry.deleteMany(),
    prisma.scratchCard.deleteMany(),
    prisma.coupon.deleteMany(),
    prisma.appContentSection.deleteMany(),
    prisma.walletEntry.deleteMany(),
    prisma.withdrawal.deleteMany(),
    prisma.refund.deleteMany(),
    prisma.payment.deleteMany(),
    prisma.dressOrderLine.deleteMany(),
    prisma.dressOrder.deleteMany(),
    prisma.dress.deleteMany(),
    prisma.orderTrip.deleteMany(),
    prisma.orderEvent.deleteMany(),
    prisma.orderItem.deleteMany(),
    prisma.order.deleteMany(),
    prisma.deliveryAgent.deleteMany(),
    prisma.designLevel.deleteMany(),
    prisma.subService.deleteMany(),
    prisma.service.deleteMany(),
    prisma.platformSetting.deleteMany(),
    prisma.notification.deleteMany(),
    prisma.broadcast.deleteMany(),
    prisma.device.deleteMany(),
    prisma.session.deleteMany(),
    prisma.otpCode.deleteMany(),
    prisma.upload.deleteMany(),
    prisma.activityLog.deleteMany(),
    prisma.savedBoutique.deleteMany(),
    prisma.boutiquePhoto.deleteMany(),
    prisma.boutiquePrice.deleteMany(),
    prisma.boutiqueDesignCharge.deleteMany(),
    prisma.boutique.deleteMany(),
    prisma.customerAddress.deleteMany(),
    prisma.customer.deleteMany(),
    prisma.partnerAccount.deleteMany(),
    prisma.adminUser.deleteMany(),
  ]);
}

/** The starting coupons (FIRST100, FEST25, MAGGAM150, BRIDE) — what the seed gives a new database. */
export async function seedCoupons() {
  await prisma.coupon.createMany({ data: DEFAULT_COUPONS.map((c, i) => ({ ...c, createdAt: new Date(Date.UTC(2026, 0, 1, 0, i)) })) });
}
