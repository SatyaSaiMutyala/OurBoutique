/**
 * Test settings — import FIRST in every test file (before anything from src/).
 * Integration tests use TEST_DATABASE_URL only, never the development database.
 */
import 'dotenv/config';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const testDb = process.env.TEST_DATABASE_URL?.trim();
if (testDb && testDb === process.env.DATABASE_URL?.trim()) {
  throw new Error('TEST_DATABASE_URL must be a separate database — the tests empty its tables.');
}

/** True when a test database is configured (integration tests run). */
export const hasTestDb = Boolean(testDb);

Object.assign(process.env, {
  NODE_ENV: 'test',
  // Unreachable placeholder when there is no test database: unit tests never touch it.
  DATABASE_URL: testDb || 'mysql://nobody:nothing@127.0.0.1:9/none',
  JWT_ACCESS_SECRET: 'test-secret-that-is-long-enough-for-hs256-signing',
  JWT_ACCESS_TTL: '15m',
  OTP_DRIVER: 'test',
  TEST_OTP: '1234',
  OTP_RESEND_SECONDS: '0',
  OTP_MAX_ATTEMPTS: '3',
  STORAGE_DRIVER: 'local',
  UPLOAD_DIR: mkdtempSync(join(tmpdir(), 'ourboutique-uploads-')),
  PUBLIC_BASE_URL: 'http://localhost:5000',
  PUSH_DRIVER: 'log',
  CORS_ORIGINS: 'http://localhost:5173,http://localhost:5174',
  SEED_ADMIN_PASSWORD: 'Test@Password1',
});
