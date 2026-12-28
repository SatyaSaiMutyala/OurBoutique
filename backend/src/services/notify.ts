import { prisma } from '../db/prisma.js';
import type { ActorType, Prisma } from '../generated/prisma/client.js';
import type { LiveTag, PushKind } from '../contract/index.js';
import { liveNow, liveRooms } from '../realtime/live.js';
import { push, type PushMessage } from './push/index.js';

export type Recipient = { type: ActorType; id: string };

/** The screen a notification is about, which the app loads again with its bell. */
const LIVE_OF: Record<PushKind, LiveTag | null> = { order: 'orders', dressOrder: 'dressOrders', dress: 'dresses', wallet: 'wallet', boutique: 'boutique', broadcast: null };

function liveTagsOf(message: PushMessage): LiveTag[] {
  const kind = (message.data as { kind?: PushKind } | undefined)?.kind;
  const tag = kind ? LIVE_OF[kind] : null;
  return tag ? ['notifications', tag] : ['notifications'];
}

/**
 * Tells an account about something: saves it to their in-app notification list and pushes it to
 * their phones. A failed push never breaks the action that caused it — it's logged instead.
 */
export async function notify(to: Recipient | Recipient[], message: PushMessage) {
  const recipients = Array.isArray(to) ? to : [to];
  if (recipients.length === 0) return;
  try {
    await prisma.notification.createMany({
      data: recipients.map(r => ({
        actorType: r.type,
        actorId: r.id,
        title: message.title,
        body: message.body,
        ...(message.data ? { data: message.data as Prisma.InputJsonValue } : {}),
      })),
    });
    // Open apps show it at once (the bell and the screen it is about), push or not.
    liveNow(recipients, liveTagsOf(message), (message.data as { id?: string } | undefined)?.id);
    // A customer who turned notifications off still gets the in-app list, not the push.
    const customerIds = recipients.filter(r => r.type === 'customer').map(r => r.id);
    const muted = customerIds.length
      ? new Set((await prisma.customer.findMany({ where: { id: { in: customerIds }, pushOn: false }, select: { id: true } })).map(c => c.id))
      : new Set<string>();
    const pushTo = recipients.filter(r => !(r.type === 'customer' && muted.has(r.id)));
    if (pushTo.length === 0) return;
    const devices = await prisma.device.findMany({
      where: { OR: pushTo.map(r => ({ actorType: r.type, actorId: r.id })) },
      select: { token: true },
    });
    await pushTokens(devices.map(d => d.token), message);
  } catch (err) {
    console.error('[notify] could not deliver', message.title, err);
  }
}

async function pushTokens(tokens: string[], message: PushMessage) {
  if (tokens.length === 0) return;
  const { invalidTokens } = await push.send(tokens, message);
  if (invalidTokens.length) await prisma.device.deleteMany({ where: { token: { in: invalidTokens } } });
}

/**
 * The admin's broadcast: every active customer and/or every approved boutique, in their in-app list and
 * on their phones. Written in batches, so a large audience doesn't make one huge query. Returns the reach.
 */
export async function notifyEveryone(who: { customers: boolean; partners: boolean }, message: PushMessage): Promise<number> {
  const [customers, partners] = await Promise.all([
    who.customers ? prisma.customer.findMany({ where: { status: 'active' }, select: { id: true, pushOn: true } }) : [],
    who.partners ? prisma.partnerAccount.findMany({ where: { status: 'active' }, select: { id: true } }) : [],
  ]);
  const all: Array<Recipient & { pushOn: boolean }> = [
    ...customers.map(c => ({ type: 'customer' as const, id: c.id, pushOn: c.pushOn })),
    ...partners.map(p => ({ type: 'partner' as const, id: p.id, pushOn: true })),
  ];
  const BATCH = 1000;
  for (let i = 0; i < all.length; i += BATCH) {
    const batch = all.slice(i, i + BATCH);
    await prisma.notification.createMany({
      data: batch.map(r => ({ actorType: r.type, actorId: r.id, title: message.title, body: message.body, ...(message.data ? { data: message.data as Prisma.InputJsonValue } : {}) })),
    });
    const on = batch.filter(r => r.pushOn);
    if (!on.length) continue;
    try {
      const devices = await prisma.device.findMany({ where: { OR: [{ actorType: 'customer', actorId: { in: on.filter(r => r.type === 'customer').map(r => r.id) } }, { actorType: 'partner', actorId: { in: on.filter(r => r.type === 'partner').map(r => r.id) } }] }, select: { token: true } });
      await pushTokens(devices.map(d => d.token), message);
    } catch (err) {
      console.error('[notify] broadcast push failed', message.title, err);
    }
  }
  // Every open app's bell, each at its own moment (`everyone` spreads the reloads).
  liveRooms([...(who.customers ? ['customers'] : []), ...(who.partners ? ['partners'] : [])], ['notifications']);
  return all.length;
}
