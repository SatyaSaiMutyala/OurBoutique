import { env, isProduction } from '../../config/env.js';
import { prisma } from '../../db/prisma.js';
import type { OtpApp } from '../../generated/prisma/enums.js';
import { badRequest, tooMany } from '../../lib/ApiError.js';
import { hmac, randomOtp, sameHash } from '../../lib/crypto.js';
import { Messages } from '../../lib/messages.js';
import { displayPhone } from '../../lib/phone.js';
import { sms } from '../../services/sms.js';

/** At most this many codes per phone and app in an hour. */
export const OTP_PER_HOUR = 5;

const codeHash = (phone: string, app: OtpApp, code: string) => hmac(`${phone}:${app}:${code}`);

/** Creates and sends a code. Older unused codes for the same phone stop working. */
export async function sendOtp(phone: string, app: OtpApp) {
  const now = Date.now();
  const last = await prisma.otpCode.findFirst({ where: { phone, app }, orderBy: { createdAt: 'desc' }, select: { createdAt: true } });
  if (last) {
    const wait = Math.ceil(env.OTP_RESEND_SECONDS - (now - last.createdAt.getTime()) / 1000);
    if (wait > 0) throw tooMany(Messages.otpWait(wait), wait);
  }
  const lastHour = await prisma.otpCode.count({ where: { phone, app, createdAt: { gte: new Date(now - 3_600_000) } } });
  if (lastHour >= OTP_PER_HOUR) throw tooMany(Messages.otpHourlyLimit, 3600);

  const code = sms.makeCode(randomOtp);
  await prisma.otpCode.updateMany({ where: { phone, app, consumedAt: null }, data: { consumedAt: new Date(now) } });
  const otp = await prisma.otpCode.create({
    data: { phone, app, codeHash: codeHash(phone, app, code), expiresAt: new Date(now + env.OTP_TTL_MINUTES * 60_000) },
  });
  try {
    await sms.sendOtp(phone, code);
  } catch (err) {
    await prisma.otpCode.delete({ where: { id: otp.id } }).catch(() => undefined);
    throw err;
  }
  return {
    message: Messages.otpSent(displayPhone(phone)),
    data: {
      phone,
      expiresInSeconds: env.OTP_TTL_MINUTES * 60,
      resendInSeconds: env.OTP_RESEND_SECONDS,
      // Testing only: lets the apps show "use 1234". Never sent in production.
      ...(sms.name === 'test' && !isProduction ? { testOtp: env.TEST_OTP } : {}),
    },
  };
}

/** Checks a code. Wrong tries are counted; after OTP_MAX_ATTEMPTS the code stops working. */
export async function checkOtp(phone: string, app: OtpApp, code: string) {
  const otp = await prisma.otpCode.findFirst({ where: { phone, app, consumedAt: null }, orderBy: { createdAt: 'desc' } });
  if (!otp || otp.expiresAt < new Date()) throw badRequest(Messages.otpExpired, 'otp_expired');
  if (otp.attempts >= env.OTP_MAX_ATTEMPTS) throw tooMany(Messages.otpLocked);

  if (!sameHash(otp.codeHash, codeHash(phone, app, code))) {
    const updated = await prisma.otpCode.update({ where: { id: otp.id }, data: { attempts: { increment: 1 } }, select: { attempts: true } });
    const left = env.OTP_MAX_ATTEMPTS - updated.attempts;
    if (left <= 0) await prisma.otpCode.update({ where: { id: otp.id }, data: { consumedAt: new Date() } });
    throw badRequest(Messages.otpWrong(left), 'otp_wrong');
  }
  // One use only, even if the same code arrives twice at once.
  const { count } = await prisma.otpCode.updateMany({ where: { id: otp.id, consumedAt: null }, data: { consumedAt: new Date() } });
  if (count !== 1) throw badRequest(Messages.otpExpired, 'otp_expired');
}
