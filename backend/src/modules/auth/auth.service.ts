import { prisma } from '../../db/prisma.js';
import type { OtpApp } from '../../generated/prisma/enums.js';
import { ApiError, forbidden, unauthorized } from '../../lib/ApiError.js';
import { HttpStatus } from '../../lib/httpStatus.js';
import { checkPassword, hashPassword } from '../../lib/crypto.js';
import { Messages } from '../../lib/messages.js';
import { platformSettings } from '../../services/settings.js';
import { newReferralCode } from '../customers/customers.service.js';
import { accountView } from './accounts.js';
import { checkOtp, sendOtp } from './otp.js';
import { startSession } from './sessions.js';

/** Stops an OTP being sent to a number that can't sign in to that app anyway. */
async function assertCanUseApp(phone: string, app: OtpApp) {
  if (app === 'customer') {
    const c = await prisma.customer.findUnique({ where: { phone }, select: { status: true } });
    if (c?.status === 'blocked') throw forbidden(Messages.customerBlocked, 'account_blocked');
    return;
  }
  const p = await prisma.partnerAccount.findUnique({ where: { phone }, select: { status: true, boutique: { select: { rejectReason: true } } } });
  if (!p) {
    if (!(await platformSettings()).vendorSelfSignup) throw forbidden(Messages.partnerNotRegistered, 'partner_not_registered');
    return;
  }
  if (p.status === 'blocked') throw forbidden(Messages.partnerBlocked, 'account_blocked');
  if (p.status === 'rejected') {
    const reason = p.boutique?.rejectReason;
    throw forbidden(reason ? Messages.partnerRejectedBecause(reason) : Messages.partnerRejected, 'account_rejected');
  }
}

export async function requestOtp(phone: string, app: OtpApp) {
  await assertCanUseApp(phone, app);
  return sendOtp(phone, app);
}

/**
 * Verifies the code and signs in. A new customer is created on first login. A new partner number
 * becomes a "pending" boutique account (waiting for admin approval) when self-signup is on.
 */
export async function verifyOtp(phone: string, app: OtpApp, code: string, userAgent?: string) {
  await assertCanUseApp(phone, app);
  await checkOtp(phone, app, code);
  const now = new Date();

  if (app === 'customer') {
    const existing = await prisma.customer.findUnique({ where: { phone }, select: { id: true } });
    const customer = existing
      ? await prisma.customer.update({ where: { id: existing.id }, data: { lastLoginAt: now }, select: { id: true } })
      : await prisma.customer.create({ data: { phone, lastLoginAt: now, referralCode: await newReferralCode() }, select: { id: true } });
    const tokens = await startSession({ type: 'customer', id: customer.id }, userAgent);
    return { ...tokens, isNew: !existing, account: await accountView('customer', customer.id) };
  }

  const existing = await prisma.partnerAccount.findUnique({ where: { phone }, select: { id: true } });
  const partner = existing
    ? await prisma.partnerAccount.update({ where: { id: existing.id }, data: { lastLoginAt: now }, select: { id: true } })
    : await prisma.partnerAccount.create({ data: { phone, status: 'pending', lastLoginAt: now }, select: { id: true } });
  const tokens = await startSession({ type: 'partner', id: partner.id }, userAgent);
  return { ...tokens, isNew: !existing, account: await accountView('partner', partner.id) };
}

/** Compared against when the email is unknown, so a wrong email takes as long as a wrong password. */
let dummyHash: Promise<string> | undefined;
const dummy = () => (dummyHash ??= hashPassword('not-a-real-password-just-for-timing'));

const locked = (minutes: number, seconds: number) => new ApiError(HttpStatus.TOO_MANY_REQUESTS, Messages.adminLocked(minutes), 'login_locked', undefined, seconds);

/** Wrong passwords in a row before an admin account waits, and how long (guessing protection per account). */
export const ADMIN_LOGIN_MAX_FAILS = 5;
export const ADMIN_LOCK_MINUTES = 15;

export async function adminLogin(email: string, password: string, userAgent?: string) {
  const admin = await prisma.adminUser.findUnique({ where: { email } });
  const now = new Date();
  if (admin?.lockedUntil && admin.lockedUntil > now) {
    const seconds = Math.ceil((admin.lockedUntil.getTime() - now.getTime()) / 1000);
    throw locked(Math.ceil(seconds / 60), seconds);
  }
  const matches = await checkPassword(password, admin?.passwordHash ?? (await dummy()));
  if (!admin) throw unauthorized(Messages.adminWrongLogin, 'wrong_login');
  if (!matches) {
    const fails = (admin.lockedUntil ? 0 : admin.failedLogins) + 1;
    const lock = fails >= ADMIN_LOGIN_MAX_FAILS;
    await prisma.adminUser.update({
      where: { id: admin.id },
      data: lock ? { failedLogins: 0, lockedUntil: new Date(now.getTime() + ADMIN_LOCK_MINUTES * 60_000) } : { failedLogins: fails, lockedUntil: null },
    });
    if (lock) throw locked(ADMIN_LOCK_MINUTES, ADMIN_LOCK_MINUTES * 60);
    // Same words as an unknown email, so the answer never tells which emails are admins.
    throw unauthorized(Messages.adminWrongLogin, 'wrong_login');
  }
  if (!admin.active) throw forbidden(Messages.adminInactive, 'admin_inactive');
  await prisma.adminUser.update({ where: { id: admin.id }, data: { lastLoginAt: now, failedLogins: 0, lockedUntil: null } });
  const tokens = await startSession({ type: 'admin', id: admin.id, role: admin.role }, userAgent);
  return { ...tokens, account: await accountView('admin', admin.id) };
}
