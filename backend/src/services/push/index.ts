import { env, isTest } from '../../config/env.js';
import { fcmPush } from './fcm.js';
import { logPush } from './log.js';
import type { PushSender } from './types.js';

export type { PushMessage, PushSender } from './types.js';

/** Picked by PUSH_DRIVER in .env. */
export const push: PushSender = env.PUSH_DRIVER === 'fcm' ? fcmPush(env.FIREBASE_SERVICE_ACCOUNT_PATH!) : logPush(isTest);
