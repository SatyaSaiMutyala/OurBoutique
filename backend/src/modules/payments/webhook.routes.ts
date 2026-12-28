import express, { Router } from 'express';
import { handleWebhook } from './payments.service.js';

/**
 * POST /api/payments/razorpay/webhook — Razorpay calls this (no login). The signature is checked over
 * the raw body, so this route reads the body itself (mounted before express.json in app.ts).
 */
export const razorpayWebhook = Router();
razorpayWebhook.post('/', express.raw({ type: () => true, limit: '1mb' }), async (req, res) => {
  const body = Buffer.isBuffer(req.body) ? req.body : Buffer.from('');
  await handleWebhook(body, req.header('x-razorpay-signature') ?? undefined);
  res.json({ ok: true });
});
