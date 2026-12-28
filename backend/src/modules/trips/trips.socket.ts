import { TRIP_EVENTS, type TripWatchAck } from '../../contract/index.js';
import { prisma } from '../../db/prisma.js';
import { ApiError } from '../../lib/ApiError.js';
import { Messages } from '../../lib/messages.js';
import type { LiveSocket } from '../../realtime/hub.js';
import { pinOf } from './trips.view.js';
import { liveTripView, openTripIdFor, openTripOf, recordPoint, tripRoom } from './trips.service.js';

const orderIdOf = (raw: unknown) => {
  const id = typeof raw === 'object' && raw ? (raw as { orderId?: unknown }).orderId : undefined;
  return typeof id === 'string' && /^[A-Z0-9]{2,12}$/.test(id) ? id : null;
};
const reply = (ack: unknown) => (typeof ack === 'function' ? (ack as (a: unknown) => void) : () => undefined);

/**
 * The trip events on a logged-in socket (contract/trips.ts):
 *   trip:watch   her own order (customer) or any order (admin) → joins `trip:<orderId>`; the answer
 *                carries the trip so far and her pin, so the map is never empty on opening.
 *   trip:send    the boutique's own open trip (iPhone) → one point.
 */
export function tripSocket(socket: LiveSocket) {
  const { type, id } = socket.data.auth;

  socket.on(TRIP_EVENTS.watch, async (raw: unknown, ack: unknown) => {
    const answer = reply(ack);
    const orderId = orderIdOf(raw);
    if (!orderId || type === 'partner') return answer({ ok: false, message: Messages.tripNotYours } satisfies TripWatchAck);
    try {
      const order = await prisma.order.findFirst({ where: { id: orderId, ...(type === 'customer' ? { customerId: id } : {}) }, select: { id: true, visitLat: true, visitLng: true } });
      if (!order) return answer({ ok: false, message: Messages.tripNotYours } satisfies TripWatchAck);
      await socket.join(tripRoom(order.id));
      const trip = await openTripOf(order.id);
      answer({ ok: true, trip: trip ? liveTripView(trip) : null, pin: pinOf(order) } satisfies TripWatchAck);
    } catch {
      answer({ ok: false, message: Messages.generic } satisfies TripWatchAck);
    }
  });

  socket.on(TRIP_EVENTS.unwatch, (raw: unknown) => {
    const orderId = orderIdOf(raw);
    if (orderId) void socket.leave(tripRoom(orderId));
  });

  socket.on(TRIP_EVENTS.send, async (raw: unknown, ack: unknown) => {
    const answer = reply(ack);
    const orderId = orderIdOf(raw);
    if (type !== 'partner' || !orderId) return answer({ ok: false, active: false });
    try {
      const tripId = await openTripIdFor(orderId, id);
      const active = tripId ? await recordPoint(tripId, id, raw as { lat?: unknown; lng?: unknown; accuracy?: unknown }) : false;
      answer({ ok: true, active });
    } catch (err) {
      answer({ ok: false, active: true, message: err instanceof ApiError ? err.message : Messages.generic });
    }
  });
}
