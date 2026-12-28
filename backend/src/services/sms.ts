import { env, isTest } from '../config/env.js';
import { unavailable } from '../lib/ApiError.js';
import { Messages } from '../lib/messages.js';
import { displayPhone } from '../lib/phone.js';

/**
 * Sends OTP codes. "test" sends nothing — the code is always TEST_OTP. "provider" is the real SMS
 * service, connected before going live (MSG91, Twilio, AWS SNS, …).
 */
export interface SmsSender {
  readonly name: 'test' | 'provider';
  /** The code to send (test driver: always TEST_OTP). */
  makeCode(random: () => string): string;
  sendOtp(phone: string, code: string): Promise<void>;
}

const testSms: SmsSender = {
  name: 'test',
  makeCode: () => env.TEST_OTP,
  async sendOtp(phone) {
    if (!isTest) console.info(`[sms] test OTP for ${displayPhone(phone)} is ${env.TEST_OTP} (no SMS sent)`);
  },
};

const providerSms: SmsSender = {
  name: 'provider',
  makeCode: random => random(),
  async sendOtp() {
    // Connected with the SMS provider before launch (Phase 11).
    throw unavailable(Messages.smsUnavailable);
  },
};

export const sms: SmsSender = env.OTP_DRIVER === 'provider' ? providerSms : testSms;
