import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import { isTest } from '../config/env.js';
import { HttpStatus } from '../lib/httpStatus.js';
import { Messages } from '../lib/messages.js';

const body = { message: Messages.tooMany, code: 'too_many_requests' };

/** Normal API traffic: generous, only stops runaway clients. Off in tests. */
export const apiLimiter = rateLimit({
  windowMs: 60_000,
  limit: 300,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  statusCode: HttpStatus.TOO_MANY_REQUESTS,
  message: body,
  skip: () => isTest,
});

/**
 * Uploads: 60 files per account in 10 minutes (a boutique adding a whole gallery fits; a runaway
 * script doesn't). Counted per signed-in account, so people on the same Wi-Fi don't share it.
 */
export const uploadLimiter = rateLimit({
  windowMs: 10 * 60_000,
  limit: 60,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  statusCode: HttpStatus.TOO_MANY_REQUESTS,
  message: { message: Messages.tooManyUploads, code: 'too_many_requests' },
  keyGenerator: req => `${req.auth?.type ?? 'anon'}:${req.auth?.id ?? ''}`,
  skip: () => isTest,
});

/** Login, OTP and refresh: 20 tries per IP per 15 minutes. (Per-phone OTP limits live in the OTP service.) */
export const authLimiter = rateLimit({
  windowMs: 15 * 60_000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  statusCode: HttpStatus.TOO_MANY_REQUESTS,
  message: body,
  skip: () => isTest,
});

/** A live trip's points (one every few seconds): far more than that is a broken or hostile client. */
export const tripPointLimiter = rateLimit({
  windowMs: 60_000,
  limit: 60,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  statusCode: HttpStatus.TOO_MANY_REQUESTS,
  // Per trip token (each trip its own budget); without one, per IP.
  keyGenerator: req => (req.get('authorization') ? `trip:${req.get('authorization')}`.slice(0, 600) : ipKeyGenerator(req.ip ?? '')),
  message: { message: Messages.tooManyTripPoints, code: 'too_many_requests' },
  skip: () => isTest,
});
