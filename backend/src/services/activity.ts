import { prisma } from '../db/prisma.js';
import type { AuthContext } from '../middlewares/auth.js';

/**
 * Records who did what, for the admin panel's activity log. Write the summary as a plain sentence
 * ("Approved Swarna Designers"). Logging never breaks the action itself.
 */
export async function logActivity(
  by: Pick<AuthContext, 'type' | 'id' | 'name'>,
  entry: { action: string; summary: string; entityType?: string; entityId?: string },
) {
  try {
    await prisma.activityLog.create({
      data: {
        actorType: by.type,
        actorId: by.id,
        actorName: by.name,
        action: entry.action,
        summary: entry.summary,
        entityType: entry.entityType ?? null,
        entityId: entry.entityId ?? null,
      },
    });
  } catch (err) {
    console.error('[activity] could not record', entry.action, err);
  }
}
