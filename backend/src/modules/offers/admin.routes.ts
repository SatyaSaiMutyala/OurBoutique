import { Router } from 'express';
import type { CouponView } from '../../contract/index.js';
import { prisma } from '../../db/prisma.js';
import type { Coupon as CouponRow, Prisma } from '../../generated/prisma/client.js';
import { badRequest, conflict, invalid, notFound } from '../../lib/ApiError.js';
import { pageArgs, pageMeta, searchWhere, sortBy } from '../../lib/list.js';
import { Messages } from '../../lib/messages.js';
import { created, done, ok, page } from '../../lib/respond.js';
import { parse } from '../../lib/validate.js';
import { actor, authenticate, requireAccess } from '../../middlewares/auth.js';
import { logActivity } from '../../services/activity.js';
import { couponOf } from '../orders/orders.service.js';
import { couponCodeParam, couponCreate, couponListParams, couponPatch } from './offers.schemas.js';

/**
 * /api/admin/coupons — the codes customers type while booking. Switched-off or expired ones stop working
 * at once; the apps get the new list with their next GET /api/config. Uses are counted from the bookings
 * that used the code (cancelled and rejected ones don't count).
 */
export const adminCouponRoutes = Router();

const canView = [authenticate('admin'), requireAccess('offers')];
const canManage = [authenticate('admin'), requireAccess('offers', 'edit')];

async function usesOf(codes: string[]) {
  if (!codes.length) return new Map<string, number>();
  const groups = await prisma.order.groupBy({ by: ['couponCode'], where: { couponCode: { in: codes }, status: { notIn: ['cancelled', 'rejected'] } }, _count: { _all: true } });
  return new Map(groups.map(g => [g.couponCode ?? '', g._count._all]));
}

const view = (row: CouponRow, uses: number): CouponView => ({ ...couponOf(row), active: row.active, uses, createdAt: row.createdAt.toISOString() });

/** A % coupon keeps `maxOff`; a ₹ one has none. */
const discountColumns = (b: { flat?: number | null; percent?: number | null; maxOff?: number | null }) =>
  b.flat ? { flat: b.flat, percent: null, maxOff: null } : { flat: null, percent: b.percent ?? null, maxOff: b.maxOff ?? null };

adminCouponRoutes.get('/', ...canView, async (req, res) => {
  const q = parse(couponListParams, req.query);
  const where: Prisma.CouponWhereInput = {
    ...(q.active ? { active: q.active === 'true' } : {}),
    ...searchWhere(q.search, ['code', 'title', 'description']),
  };
  const [rows, total] = await Promise.all([
    prisma.coupon.findMany({ where, orderBy: sortBy(q.sort, ['code', 'createdAt'], { createdAt: 'asc' }), ...pageArgs(q) }),
    prisma.coupon.count({ where }),
  ]);
  const uses = await usesOf(rows.map(r => r.code));
  page(res, rows.map(r => view(r, uses.get(r.code) ?? 0)), pageMeta(q, total));
});

adminCouponRoutes.post('/', ...canManage, async (req, res) => {
  const b = parse(couponCreate, req.body);
  if (await prisma.coupon.findUnique({ where: { code: b.code }, select: { code: true } })) throw conflict(Messages.couponExists(b.code), 'coupon_exists');
  if (await prisma.customer.findUnique({ where: { referralCode: b.code }, select: { id: true } })) throw conflict(Messages.couponIsReferral(b.code), 'coupon_exists');
  const row = await prisma.coupon.create({
    data: {
      code: b.code,
      title: b.title,
      description: b.description ?? '',
      ...discountColumns(b),
      minOrder: b.minOrder ?? null,
      firstOrderOnly: b.firstOrderOnly ?? false,
      validTill: b.validTill ?? null,
      active: b.active ?? true,
    },
  });
  await logActivity(actor(req), { action: 'coupon.create', entityType: 'coupon', entityId: row.code, summary: `Added coupon ${row.code} (${row.title})` });
  created(res, view(row, 0), Messages.couponSaved(row.code));
});

adminCouponRoutes.patch('/:code', ...canManage, async (req, res) => {
  const { code } = parse(couponCodeParam, req.params);
  const b = parse(couponPatch, req.body);
  const row = await prisma.coupon.findUnique({ where: { code } });
  if (!row) throw notFound(Messages.couponNotFound);
  if (b.code && b.code !== row.code) throw badRequest(Messages.couponCodeFixed, 'code_fixed');
  // ₹ off or % off: switching kind clears the other; `maxOff` only goes with % off.
  let discount: Prisma.CouponUpdateInput = {};
  if (b.flat) discount = { flat: b.flat, percent: null, maxOff: null };
  else if (b.percent) discount = { flat: null, percent: b.percent, maxOff: b.maxOff !== undefined ? b.maxOff : row.maxOff };
  else if (b.flat === null || b.percent === null) throw invalid({ flat: Messages.couponNeedsDiscount }, Messages.couponNeedsDiscount);
  else if (b.maxOff !== undefined && row.percent) discount = { maxOff: b.maxOff };
  const data: Prisma.CouponUpdateInput = {
    ...(b.title !== undefined ? { title: b.title } : {}),
    ...(b.description !== undefined ? { description: b.description } : {}),
    ...discount,
    ...(b.minOrder !== undefined ? { minOrder: b.minOrder } : {}),
    ...(b.firstOrderOnly !== undefined ? { firstOrderOnly: b.firstOrderOnly } : {}),
    ...(b.validTill !== undefined ? { validTill: b.validTill } : {}),
    ...(b.active !== undefined ? { active: b.active } : {}),
  };
  const next = await prisma.coupon.update({ where: { code }, data });
  const onlySwitch = Object.keys(b).length === 1 && b.active !== undefined;
  const message = onlySwitch ? (b.active ? Messages.couponOn(code) : Messages.couponOffNow(code)) : Messages.couponSaved(code);
  await logActivity(actor(req), { action: 'coupon.update', entityType: 'coupon', entityId: code, summary: message.replace(/ · .*$/, '').replace(/\.$/, '') });
  ok(res, view(next, (await usesOf([code])).get(code) ?? 0), message);
});

adminCouponRoutes.delete('/:code', ...canManage, async (req, res) => {
  const { code } = parse(couponCodeParam, req.params);
  const row = await prisma.coupon.findUnique({ where: { code } });
  if (!row) throw notFound(Messages.couponNotFound);
  // Past bookings keep their code and discount (orders.coupon_code is plain text).
  await prisma.coupon.delete({ where: { code } });
  await logActivity(actor(req), { action: 'coupon.delete', entityType: 'coupon', entityId: code, summary: `Deleted coupon ${code}` });
  done(res, Messages.couponDeleted(code));
});
