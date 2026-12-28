import { Router, type Request } from 'express';
import { prisma } from '../../db/prisma.js';
import { notFound } from '../../lib/ApiError.js';
import { Messages } from '../../lib/messages.js';
import { ok } from '../../lib/respond.js';
import { parse } from '../../lib/validate.js';
import { actor, authenticate, requireActivePartner } from '../../middlewares/auth.js';
import { logActivity } from '../../services/activity.js';
import { boutiqueStatus, findFull, liveMenu, partnerView } from '../boutiques/boutiques.service.js';
import { verifyBody } from '../orders/orders.schemas.js';
import { startDepositCheckout, verifyCheckout } from './payments.service.js';

/**
 * /api/partner/deposit — the boutique pays its security deposit in the partner app (Razorpay), once its
 * free bookings are used up. Until then it can't take new orders. The admin can still mark it paid by hand.
 */
export const partnerDepositRoutes = Router();
partnerDepositRoutes.use(authenticate('partner'), requireActivePartner());

const me = (req: Request) => actor(req).id;

async function myBoutique(req: Request) {
  const row = await prisma.boutique.findUnique({ where: { partnerId: me(req) }, select: { id: true, name: true, depositAmount: true, depositStatus: true } });
  if (!row) throw notFound(Messages.boutiqueMissing);
  return row;
}

/** Opens Razorpay checkout for the deposit (409-free: "not due" is a friendly 400). */
partnerDepositRoutes.post('/checkout', async (req, res) => {
  const b = await myBoutique(req);
  const partner = await prisma.partnerAccount.findUniqueOrThrow({ where: { id: me(req) }, select: { name: true, phone: true } });
  ok(res, await startDepositCheckout(b, partner));
});

/** Back from the checkout: Razorpay's signature is checked, then the deposit is marked paid. Sends the boutique back like GET /partner/boutique. */
partnerDepositRoutes.post('/checkout/verify', async (req, res) => {
  const body = parse(verifyBody, req.body);
  const b = await myBoutique(req);
  const { payment, outcome } = await verifyCheckout({ boutiqueId: b.id }, body, { type: 'partner', id: me(req) });
  if (outcome === 'applied') {
    await logActivity(actor(req), { action: 'boutique.depositPaid', entityType: 'boutique', entityId: b.id, summary: `${b.name} paid the ₹${payment.amount.toLocaleString('en-IN')} security deposit in the app` });
  }
  const account = await prisma.partnerAccount.findUniqueOrThrow({ where: { id: me(req) }, select: { status: true } });
  const message = outcome === 'refunded' ? Messages.depositPaidRefund : Messages.depositPaidInApp(payment.amount);
  ok(res, { status: boutiqueStatus(account.status), boutique: partnerView(await findFull({ partnerId: me(req) }), await liveMenu()) }, message);
});
