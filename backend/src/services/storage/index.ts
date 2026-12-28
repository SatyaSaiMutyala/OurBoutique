import { env } from '../../config/env.js';
import { localStorage } from './local.js';
import { s3Storage } from './s3.js';
import type { Storage } from './types.js';

export type { Storage } from './types.js';

/** Picked by STORAGE_DRIVER in .env. */
export const storage: Storage =
  env.STORAGE_DRIVER === 's3'
    ? s3Storage({ region: env.AWS_REGION!, bucket: env.S3_BUCKET!, ...(env.S3_PUBLIC_BASE_URL ? { publicBaseUrl: env.S3_PUBLIC_BASE_URL } : {}) })
    : localStorage(env.UPLOAD_DIR, env.PUBLIC_BASE_URL);
