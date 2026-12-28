import { prisma } from '../../db/prisma.js';
import type { ActorType } from '../../generated/prisma/enums.js';
import { accessOf } from '../../lib/permissions.js';

/** What the apps get about the signed-in account (login response and GET /auth/me). */
export async function accountView(type: ActorType, id: string) {
  if (type === 'customer') {
    const c = await prisma.customer.findUniqueOrThrow({ where: { id }, select: { id: true, phone: true, name: true, email: true, status: true, createdAt: true } });
    return { type, ...c, profileComplete: Boolean(c.name) };
  }
  if (type === 'partner') {
    const p = await prisma.partnerAccount.findUniqueOrThrow({ where: { id }, select: { id: true, phone: true, name: true, status: true, createdAt: true } });
    return { type, ...p };
  }
  const { access, ...a } = await prisma.adminUser.findUniqueOrThrow({ where: { id }, select: { id: true, name: true, email: true, role: true, access: true, active: true, lastLoginAt: true } });
  // What the panel may show and let them change, per module (the server checks it again on every call).
  return { type, ...a, access: accessOf(a.role, access) };
}

export type AccountView = Awaited<ReturnType<typeof accountView>>;
