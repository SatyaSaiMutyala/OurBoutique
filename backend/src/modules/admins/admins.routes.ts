import { Router, type Request } from 'express';
import { prisma } from '../../db/prisma.js';
import type { AdminRole } from '../../generated/prisma/enums.js';
import { Prisma } from '../../generated/prisma/client.js';
import { badRequest, conflict, forbidden, notFound } from '../../lib/ApiError.js';
import { hashPassword } from '../../lib/crypto.js';
import { listQuery, pageArgs, pageMeta, searchWhere, sortBy } from '../../lib/list.js';
import { Messages } from '../../lib/messages.js';
import { created, ok, page } from '../../lib/respond.js';
import { parse } from '../../lib/validate.js';
import { z } from '../../lib/zod.js';
import { actor, authenticate, requireAccess } from '../../middlewares/auth.js';
import { logActivity } from '../../services/activity.js';
import { endAllSessions } from '../auth/sessions.js';
import { ACCESS_LEVEL_LABEL, ADMIN_MODULE_LABEL, ADMIN_MODULES, accessDiff, accessOf, type AdminAccess } from '../../contract/index.js';

/** /api/admin/admins — admin panel → Admin users. Changing them: super admins only (see contract/adminAccess.ts). */
export const adminsRoutes = Router();
const canView = [authenticate('admin'), requireAccess('admins')];
const canManage = [authenticate('admin'), requireAccess('admins', 'edit')];

export const ROLE_LABEL: Record<AdminRole, string> = { superAdmin: 'Super admin', manager: 'Manager', support: 'Support' };

const role = z.enum(['superAdmin', 'manager', 'support']);
const name = z.string().trim().min(2, 'Please enter at least 2 characters.').max(80);
const email = z.email().trim().toLowerCase().max(120);
const password = z.string().min(10, Messages.passwordShort).max(200);

const level = z.enum(['none', 'view', 'edit']);
/** Per module None / View / Edit; modules left out keep the role's template. */
const access = z.object(Object.fromEntries(ADMIN_MODULES.map(m => [m, level])) as Record<(typeof ADMIN_MODULES)[number], typeof level>).partial().strict();

const createBody = z.object({ name, email, role, password, access: access.optional() }).strict();
const patchBody = z.object({ name, email, role, active: z.boolean(), password, access }).partial().strict();
const listParams = listQuery.extend({ role: role.optional(), active: z.enum(['true', 'false']).optional() });

const select = { id: true, name: true, email: true, role: true, access: true, active: true, lastLoginAt: true, createdAt: true } satisfies Prisma.AdminUserSelect;
type Row = Prisma.AdminUserGetPayload<{ select: typeof select }>;

/** Same fields as the admin panel's AdminUser. `lastActive` = last login (or when they were added). */
/** `access`: what they have now, per module; `customAccess`: it differs from the role's template. */
const view = (a: Row) => ({
  id: a.id,
  name: a.name,
  email: a.email,
  role: a.role,
  access: accessOf(a.role, a.access),
  customAccess: accessDiff(a.role, accessOf(a.role, a.access)) !== null,
  active: a.active,
  lastActive: (a.lastLoginAt ?? a.createdAt).toISOString(),
});

/** What is stored: only the difference from the role's template (null = the template). */
const storedAccess = (r: AdminRole, base: unknown, patch: Partial<AdminAccess> | undefined) => {
  const diff = accessDiff(r, accessOf(r, { ...(base && typeof base === 'object' ? base : {}), ...patch }));
  return diff ?? Prisma.DbNull;
};

/** "Money: View → Edit, Orders: Edit → None" for the activity log. */
function accessChanges(before: AdminAccess, after: AdminAccess) {
  return ADMIN_MODULES.filter(m => before[m] !== after[m]).map(m => `${ADMIN_MODULE_LABEL[m]}: ${ACCESS_LEVEL_LABEL[before[m]]} → ${ACCESS_LEVEL_LABEL[after[m]]}`);
}

const idOf = (req: Request) => parse(z.string().max(32), req.params.id);

async function assertEmailFree(value: string, exceptId?: string) {
  const other = await prisma.adminUser.findUnique({ where: { email: value }, select: { id: true } });
  if (other && other.id !== exceptId) throw conflict(Messages.adminEmailTaken, 'email_taken');
}

/** ?search=&role=&active=&sort=&page=&limit= (15 a page). */
adminsRoutes.get('/', ...canView, async (req, res) => {
  const q = parse(listParams, req.query);
  const where: Prisma.AdminUserWhereInput = {
    ...(q.role ? { role: q.role } : {}),
    ...(q.active ? { active: q.active === 'true' } : {}),
    ...searchWhere(q.search, ['name', 'email']),
  };
  const [items, total] = await Promise.all([
    prisma.adminUser.findMany({ where, select, orderBy: sortBy(q.sort, ['name', 'email', 'createdAt', 'lastLoginAt'], { createdAt: 'asc' }), ...pageArgs(q) }),
    prisma.adminUser.count({ where }),
  ]);
  page(res, items.map(view), pageMeta(q, total));
});

adminsRoutes.post('/', ...canManage, async (req, res) => {
  const body = parse(createBody, req.body);
  await assertEmailFree(body.email);
  const { password: plain, access: chosen, ...rest } = body;
  if (chosen && body.role === 'superAdmin') throw badRequest(Messages.adminAccessSuper, 'super_admin_access');
  const row = await prisma.adminUser.create({ data: { ...rest, access: storedAccess(body.role, null, chosen), passwordHash: await hashPassword(plain) }, select });
  const custom = accessChanges(accessOf(row.role), accessOf(row.role, row.access));
  await logActivity(actor(req), { action: 'admin.create', entityType: 'admin', entityId: row.id, summary: `Added ${row.name} (${row.email}) as ${ROLE_LABEL[row.role]}${custom.length ? ` · ${custom.join(', ')}` : ''}` });
  created(res, view(row), Messages.adminAdded(row.name, ROLE_LABEL[row.role]));
});

adminsRoutes.patch('/:id', ...canManage, async (req, res) => {
  const id = idOf(req);
  const body = parse(patchBody, req.body);
  const me = actor(req);
  const before = await prisma.adminUser.findUnique({ where: { id }, select });
  if (!before) throw notFound(Messages.adminNotFound);

  const turningOff = body.active === false && before.active;
  const demoting = body.role !== undefined && body.role !== 'superAdmin' && before.role === 'superAdmin';
  if (id === me.id && (turningOff || (body.role !== undefined && body.role !== before.role) || body.access)) throw forbidden(Messages.notYourself, 'not_yourself');
  const nextRole = body.role ?? before.role;
  if (body.access && nextRole === 'superAdmin') throw badRequest(Messages.adminAccessSuper, 'super_admin_access');
  if ((turningOff || demoting) && before.active && before.role === 'superAdmin') {
    const others = await prisma.adminUser.count({ where: { role: 'superAdmin', active: true, id: { not: id } } });
    if (others === 0) throw conflict(Messages.lastSuperAdmin, 'last_super_admin');
  }
  if (body.email !== undefined) await assertEmailFree(body.email, id);

  const { password: plain, access: chosen, ...rest } = body;
  // A new role is a new template: what was set on the old one goes, unless new access comes with it.
  const roleChanged = body.role !== undefined && body.role !== before.role;
  const nextAccess = chosen || roleChanged ? { access: storedAccess(nextRole, roleChanged ? null : before.access, chosen) } : {};
  const row = await prisma.adminUser.update({ where: { id }, data: { ...rest, ...nextAccess, ...(plain ? { passwordHash: await hashPassword(plain), failedLogins: 0, lockedUntil: null } : {}) }, select });
  if (turningOff || plain) await endAllSessions({ type: 'admin', id });

  const changes: string[] = [];
  if (body.name !== undefined && body.name !== before.name) changes.push(`name to ${row.name}`);
  if (body.email !== undefined && body.email !== before.email) changes.push(`email to ${row.email}`);
  if (body.role !== undefined && body.role !== before.role) changes.push(`role to ${ROLE_LABEL[row.role]}`);
  if (plain) changes.push('password');
  const accessMoved = accessChanges(accessOf(before.role, before.access), accessOf(row.role, row.access));
  if (accessMoved.length && !roleChanged) changes.push(`access (${accessMoved.join(', ')})`);
  const by = { entityType: 'admin', entityId: id };
  if (changes.length) await logActivity(me, { action: 'admin.update', ...by, summary: `Changed ${before.name}’s ${changes.join(', ')}` });
  if (body.active !== undefined && body.active !== before.active) {
    await logActivity(me, { action: body.active ? 'admin.enable' : 'admin.disable', ...by, summary: body.active ? `Let ${row.name} log in again` : `Turned off ${row.name}’s login` });
  }

  const message =
    body.active !== undefined && body.active !== before.active
      ? body.active ? Messages.adminTurnedOn(row.name) : Messages.adminTurnedOff(row.name)
      : plain && changes.length === 1
        ? Messages.adminPasswordChanged(row.name)
        : accessMoved.length && changes.length === 1 && !roleChanged
          ? Messages.adminAccessSaved(row.name)
          : Messages.adminSaved(row.name);
  ok(res, view(row), message);
});
