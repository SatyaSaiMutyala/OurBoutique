import { Router, type Request } from 'express';
import { prisma } from '../../db/prisma.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { dateRange, pageArgs, pageMeta, searchWhere, sortBy } from '../../lib/list.js';
import { Messages } from '../../lib/messages.js';
import { created, ok, page } from '../../lib/respond.js';
import { parse } from '../../lib/validate.js';
import { z } from '../../lib/zod.js';
import { actor, authenticate, requireAccess } from '../../middlewares/auth.js';
import { logActivity } from '../../services/activity.js';
import { endAllSessions } from '../auth/sessions.js';
import { badRequest } from '../../lib/ApiError.js';
import { moveRewards } from '../../services/rewards.js';
import { adminCreate, adminListParams, adminPatch } from './customers.schemas.js';
import { addressOrder, addressSelect, addressView, adminView, assertPhoneFree, customerSelect, findCustomer, localPhone, newReferralCode } from './customers.service.js';

/** /api/admin/customers — admin panel → Customers. Everyone can look; managers and super admins can change. */
export const adminCustomersRoutes = Router();
const canView = [authenticate('admin'), requireAccess('customers')];
const canManage = [authenticate('admin'), requireAccess('customers', 'edit')];

const idOf = (req: Request) => parse(z.string().max(32), req.params.id);
const nameOf = (c: { name: string | null; phone: string }) => c.name ?? localPhone(c.phone);

/** "98765 43210" or "+91 98765-43210" in the search box finds the number however it was typed. */
function customerSearch(search: string | undefined): Prisma.CustomerWhereInput | undefined {
  if (!search) return undefined;
  if (/^[\d\s+()-]+$/.test(search)) {
    let digits = search.replace(/\D/g, '');
    if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
    if (digits) return { phone: { contains: digits } };
  }
  return searchWhere(search, ['name', 'email', 'area', 'city', 'referralCode', 'addresses.some.area']);
}

/** ?search=&status=&from=&to=&sort=&page=&limit= (15 a page, newest first). */
adminCustomersRoutes.get('/', ...canView, async (req, res) => {
  const q = parse(adminListParams, req.query);
  const joined = dateRange(q);
  const where: Prisma.CustomerWhereInput = {
    ...(q.status ? { status: q.status } : {}),
    ...(joined ? { createdAt: joined } : {}),
    ...customerSearch(q.search),
  };
  const [items, total] = await Promise.all([
    prisma.customer.findMany({ where, select: customerSelect, orderBy: sortBy(q.sort, ['name', 'createdAt', 'lastLoginAt'], { createdAt: 'desc' }), ...pageArgs(q) }),
    prisma.customer.count({ where }),
  ]);
  const orders = await orderTotals(items.map(c => c.id));
  page(res, items.map(c => ({ ...adminView(c), ...(orders.get(c.id) ?? { tailoringOrders: 0, dressOrders: 0, paidOnline: 0 }) })), pageMeta(q, total));
});

/** Tailoring and dress orders (not cancelled or rejected) and what each customer paid online, for one page of the list. */
async function orderTotals(ids: string[]) {
  const totals = new Map<string, { tailoringOrders: number; dressOrders: number; paidOnline: number }>();
  if (!ids.length) return totals;
  const live = { customerId: { in: ids }, status: { notIn: ['cancelled' as const, 'rejected' as const] } };
  const [counts, advances, balances, dresses] = await Promise.all([
    prisma.order.groupBy({ by: ['customerId'], where: live, _count: { _all: true } }),
    prisma.order.groupBy({ by: ['customerId'], where: { customerId: { in: ids }, advancePaidAt: { not: null } }, _sum: { advance: true, refunded: true } }),
    prisma.order.groupBy({ by: ['customerId'], where: { customerId: { in: ids }, balanceMethod: 'online', balancePaidAt: { not: null } }, _sum: { balance: true } }),
    prisma.dressOrder.groupBy({ by: ['customerId'], where: { customerId: { in: ids }, placedAt: { not: null }, status: { not: 'cancelled' } }, _count: { _all: true }, _sum: { total: true, refunded: true } }),
  ]);
  const row = (id: string) => totals.get(id) ?? totals.set(id, { tailoringOrders: 0, dressOrders: 0, paidOnline: 0 }).get(id)!;
  for (const c of counts) row(c.customerId).tailoringOrders = c._count._all;
  for (const a of advances) row(a.customerId).paidOnline += (a._sum.advance ?? 0) - (a._sum.refunded ?? 0);
  for (const b of balances) row(b.customerId).paidOnline += b._sum.balance ?? 0;
  for (const d of dresses) {
    row(d.customerId).dressOrders = d._count._all;
    row(d.customerId).paidOnline += (d._sum.total ?? 0) - (d._sum.refunded ?? 0);
  }
  return totals;
}

adminCustomersRoutes.get('/:id', ...canView, async (req, res) => {
  const id = idOf(req);
  const [c, addresses] = await Promise.all([
    findCustomer(id),
    prisma.customerAddress.findMany({ where: { customerId: id }, select: addressSelect, orderBy: addressOrder }),
  ]);
  ok(res, { ...adminView(c), addresses: addresses.map(addressView) });
});

adminCustomersRoutes.post('/', ...canManage, async (req, res) => {
  const body = parse(adminCreate, req.body);
  await assertPhoneFree(body.phone);
  const row = await prisma.customer.create({
    data: { ...body, email: body.email ?? null, referralCode: await newReferralCode(body.name) },
    select: customerSelect,
  });
  await logActivity(actor(req), { action: 'customer.create', entityType: 'customer', entityId: row.id, summary: `Added customer ${row.name} (${localPhone(row.phone)})` });
  created(res, { ...adminView(row), addresses: [] }, Messages.customerAdded(nameOf(row), localPhone(row.phone)));
});

adminCustomersRoutes.patch('/:id', ...canManage, async (req, res) => {
  const id = idOf(req);
  const body = parse(adminPatch, req.body);
  const before = await findCustomer(id);
  if (body.phone !== undefined) await assertPhoneFree(body.phone, id);

  const row = await prisma.customer.update({ where: { id }, data: body, select: customerSelect });
  const blocking = body.status === 'blocked' && before.status !== 'blocked';
  // Blocked: logged out everywhere at once. A new number: she logs in again with it.
  if (blocking || (body.phone !== undefined && body.phone !== before.phone)) await endAllSessions({ type: 'customer', id });

  const changes: string[] = [];
  if (body.name !== undefined && body.name !== before.name) changes.push(`name to ${row.name}`);
  if (body.phone !== undefined && body.phone !== before.phone) changes.push(`mobile to ${localPhone(row.phone)}`);
  if (body.email !== undefined && body.email !== before.email) changes.push(row.email ? `email to ${row.email}` : 'email (removed)');
  if (body.area !== undefined && body.area !== before.area) changes.push(`area to ${row.area}`);
  if (body.city !== undefined && body.city !== before.city) changes.push(`city to ${row.city}`);
  const me = actor(req);
  const by = { entityType: 'customer', entityId: id };
  const who = nameOf(row);
  if (changes.length) await logActivity(me, { action: 'customer.update', ...by, summary: `Changed ${nameOf(before)}’s ${changes.join(', ')}` });
  const statusChanged = body.status !== undefined && body.status !== before.status;
  if (statusChanged) {
    await logActivity(me, { action: blocking ? 'customer.block' : 'customer.unblock', ...by, summary: blocking ? `Blocked ${who}` : `Unblocked ${who}` });
  }

  const addresses = await prisma.customerAddress.findMany({ where: { customerId: id }, select: addressSelect, orderBy: addressOrder });
  const message = statusChanged ? (blocking ? Messages.customerBlockedByAdmin(who) : Messages.customerUnblocked(who)) : Messages.customerSaved(who);
  ok(res, { ...adminView(row), addresses: addresses.map(addressView) }, message);
});

/** POST /admin/customers/:id/rewards { amount, note } — the team adds (or with −, takes) rewards by hand. */
const rewardsBody = z
  .object({
    amount: z.number({ error: 'Enter the rupees.' }).int('Enter whole rupees.').refine(n => n !== 0, 'Enter the rupees.').refine(n => Math.abs(n) <= 10000, 'At most ₹10,000 at a time.'),
    note: z.string({ error: 'Say why (she sees it).' }).trim().min(3, 'Say why (she sees it).').max(200),
  })
  .strict();
adminCustomersRoutes.post('/:id/rewards', authenticate('admin'), requireAccess('money', 'edit'), async (req, res) => {
  const id = idOf(req);
  const { amount, note } = parse(rewardsBody, req.body);
  const before = await findCustomer(id);
  if (amount < 0 && before.rewardsBalance + amount < 0) throw badRequest(Messages.rewardsBelowZero(before.rewardsBalance), 'rewards_below_zero');
  const balance = await prisma.$transaction(tx => moveRewards(tx, id, 'adjustment', amount, { note }));
  const row = await findCustomer(id);
  await logActivity(actor(req), { action: 'customer.rewards', entityType: 'customer', entityId: id, summary: `${amount > 0 ? 'Added' : 'Took'} ₹${Math.abs(amount).toLocaleString('en-IN')} ${amount > 0 ? 'to' : 'from'} ${before.name ?? localPhone(before.phone)}’s rewards: ${note}` });
  ok(res, adminView(row), Messages.rewardsAdjusted(amount, balance));
});

