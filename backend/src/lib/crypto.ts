import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { env, isTest } from '../config/env.js';

export const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

/** Keyed hash for short secrets (OTP codes), so a leaked table can't be reversed with a lookup. */
export const hmac = (value: string) => createHmac('sha256', env.JWT_ACCESS_SECRET).update(value).digest('hex');

/** Constant-time comparison of two hex digests. */
export function sameHash(a: string, b: string) {
  const x = Buffer.from(a, 'hex');
  const y = Buffer.from(b, 'hex');
  return x.length === y.length && timingSafeEqual(x, y);
}

/** Long random token (refresh tokens). */
export const randomToken = () => randomBytes(48).toString('base64url');

/** 4-digit OTP. */
export const randomOtp = () => String(randomInt(0, 10_000)).padStart(4, '0');

const BCRYPT_ROUNDS = isTest ? 4 : 12;
export const hashPassword = (password: string) => bcrypt.hash(password, BCRYPT_ROUNDS);
export const checkPassword = (password: string, hash: string) => bcrypt.compare(password, hash);
