import 'dotenv/config';
import { z } from 'zod';

const flag = z
  .enum(['true', 'false'])
  .default('false')
  .transform(v => v === 'true');
const optional = z
  .string()
  .optional()
  .transform(v => (v?.trim() ? v.trim() : undefined));

const schema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(5000),
    CORS_ORIGINS: z.string().default('http://localhost:5173,http://localhost:5174'),
    TRUST_PROXY: flag,

    DATABASE_URL: z.string().min(1, 'DATABASE_URL is required (mysql://user:password@host:3306/database)'),

    JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET must be at least 32 characters'),
    JWT_ACCESS_TTL: z.string().default('15m'),
    REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().positive().default(30),

    OTP_DRIVER: z.enum(['test', 'provider']).default('test'),
    TEST_OTP: z.string().regex(/^\d{4}$/, 'TEST_OTP must be 4 digits').default('1234'),
    OTP_TTL_MINUTES: z.coerce.number().int().positive().default(5),
    OTP_MAX_ATTEMPTS: z.coerce.number().int().positive().default(5),
    OTP_RESEND_SECONDS: z.coerce.number().int().nonnegative().default(30),
    ALLOW_TEST_OTP_IN_PRODUCTION: flag,

    STORAGE_DRIVER: z.enum(['local', 's3']).default('local'),
    UPLOAD_DIR: z.string().default('uploads'),
    PUBLIC_BASE_URL: z.string().url().default('http://localhost:5000'),
    AWS_REGION: optional,
    S3_BUCKET: optional,
    S3_PUBLIC_BASE_URL: optional,

    /** Where distances are measured from when the customer's location isn't known (Jubilee Hills, Hyderabad). */
    CITY_CENTRE_LAT: z.coerce.number().min(-90).max(90).default(17.4326),
    CITY_CENTRE_LNG: z.coerce.number().min(-180).max(180).default(78.4071),

    /** "test" = local test payments (no keys, no money) · "razorpay" = Razorpay checkout (test or live keys) */
    PAYMENTS_DRIVER: z.enum(['test', 'razorpay']).default('test'),
    RAZORPAY_KEY_ID: optional,
    RAZORPAY_KEY_SECRET: optional,
    RAZORPAY_WEBHOOK_SECRET: optional,
    ALLOW_TEST_PAYMENTS_IN_PRODUCTION: flag,

    /** Phase 10: a request slower than this (ms) is logged with its id; a database query too. 0 = off. */
    SLOW_REQUEST_MS: z.coerce.number().int().nonnegative().default(1000),
    SLOW_QUERY_MS: z.coerce.number().int().nonnegative().default(300),

    /** The website server (npm run site): the built website (web/dist) and its port. */
    SITE_DIST_DIR: z.string().default('../web/dist'),
    SITE_PORT: z.coerce.number().int().positive().default(4000),

    PUSH_DRIVER: z.enum(['log', 'fcm']).default('log'),
    FIREBASE_SERVICE_ACCOUNT_PATH: optional,
  })
  .superRefine((e, ctx) => {
    if (e.STORAGE_DRIVER === 's3' && (!e.AWS_REGION || !e.S3_BUCKET)) {
      ctx.addIssue({ code: 'custom', path: ['S3_BUCKET'], message: 'STORAGE_DRIVER=s3 needs AWS_REGION and S3_BUCKET' });
    }
    if (e.PUSH_DRIVER === 'fcm' && !e.FIREBASE_SERVICE_ACCOUNT_PATH) {
      ctx.addIssue({ code: 'custom', path: ['FIREBASE_SERVICE_ACCOUNT_PATH'], message: 'PUSH_DRIVER=fcm needs FIREBASE_SERVICE_ACCOUNT_PATH' });
    }
    if (e.PAYMENTS_DRIVER === 'razorpay' && (!e.RAZORPAY_KEY_ID || !e.RAZORPAY_KEY_SECRET)) {
      ctx.addIssue({ code: 'custom', path: ['RAZORPAY_KEY_ID'], message: 'PAYMENTS_DRIVER=razorpay needs RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET' });
    }
    if (e.NODE_ENV === 'production' && e.PAYMENTS_DRIVER === 'test' && !e.ALLOW_TEST_PAYMENTS_IN_PRODUCTION) {
      ctx.addIssue({ code: 'custom', path: ['PAYMENTS_DRIVER'], message: 'Test payments are not allowed in production (set PAYMENTS_DRIVER=razorpay)' });
    }
    if (e.NODE_ENV === 'production' && e.PAYMENTS_DRIVER === 'razorpay' && !e.RAZORPAY_WEBHOOK_SECRET) {
      ctx.addIssue({ code: 'custom', path: ['RAZORPAY_WEBHOOK_SECRET'], message: 'Production needs RAZORPAY_WEBHOOK_SECRET (Razorpay Dashboard → Webhooks)' });
    }
    if (e.NODE_ENV === 'production') {
      // Phase 10: settings that are fine on a laptop but unsafe on the live server.
      if (/replace-with|change-me|example/i.test(e.JWT_ACCESS_SECRET) || e.JWT_ACCESS_SECRET.length < 48) {
        ctx.addIssue({ code: 'custom', path: ['JWT_ACCESS_SECRET'], message: 'Production needs a new random JWT_ACCESS_SECRET of at least 48 characters (openssl rand -base64 48)' });
      }
      if (e.CORS_ORIGINS.split(',').some(o => /localhost|127\.0\.0\.1|^\s*\*\s*$/.test(o))) {
        ctx.addIssue({ code: 'custom', path: ['CORS_ORIGINS'], message: 'Production CORS_ORIGINS must list only your real sites (https://…), not localhost or *' });
      }
      if (e.CORS_ORIGINS.split(',').some(o => o.trim() && !o.trim().startsWith('https://'))) {
        ctx.addIssue({ code: 'custom', path: ['CORS_ORIGINS'], message: 'Production CORS_ORIGINS must all be https:// sites' });
      }
      if (!e.PUBLIC_BASE_URL.startsWith('https://')) {
        ctx.addIssue({ code: 'custom', path: ['PUBLIC_BASE_URL'], message: 'Production PUBLIC_BASE_URL must be https://' });
      }
    }
    if (e.NODE_ENV === 'production' && e.OTP_DRIVER === 'test' && !e.ALLOW_TEST_OTP_IN_PRODUCTION) {
      ctx.addIssue({ code: 'custom', path: ['OTP_DRIVER'], message: 'The test OTP is not allowed in production (set OTP_DRIVER=provider)' });
    }
  });

export type Env = z.infer<typeof schema>;

/** The problems with these settings ("JWT_ACCESS_SECRET: …"); empty when they're fine. Used by tests too. */
export function envProblems(source: Record<string, string | undefined>): string[] {
  const parsed = schema.safeParse(source);
  return parsed.success ? [] : parsed.error.issues.map(i => `${i.path.join('.') || 'env'}: ${i.message}`);
}

function load(): Env {
  const parsed = schema.safeParse(process.env);
  if (!parsed.success) {
    const lines = parsed.error.issues.map(i => `  • ${i.path.join('.') || 'env'}: ${i.message}`);
    throw new Error(`Backend settings (.env) are not valid:\n${lines.join('\n')}`);
  }
  return parsed.data;
}

/** Validated settings from .env. The server refuses to start with a missing or wrong value. */
export const env = load();

export const isProduction = env.NODE_ENV === 'production';
export const isTest = env.NODE_ENV === 'test';
export const corsOrigins = env.CORS_ORIGINS.split(',')
  .map(o => o.trim())
  .filter(Boolean);
