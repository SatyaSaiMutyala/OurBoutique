import type { MapPin, TripView } from '../../contract/index.js';
import type { OrderTrip } from '../../generated/prisma/client.js';

/** A trip as every app sees it. */
export function tripView(t: OrderTrip): TripView {
  return {
    id: t.id,
    kind: t.kind,
    startedAt: t.startedAt.toISOString(),
    reachedAt: t.reachedAt ? t.reachedAt.toISOString() : null,
    endedAt: t.endedAt ? t.endedAt.toISOString() : null,
    last: t.lastLat != null && t.lastLng != null && t.lastAt ? { lat: t.lastLat, lng: t.lastLng, accuracy: t.lastAccuracy, at: t.lastAt.toISOString() } : null,
  };
}

/** The visit's map pin, or null for an address without one. */
export const pinOf = (o: { visitLat: number | null; visitLng: number | null }): MapPin | null =>
  o.visitLat != null && o.visitLng != null ? { lat: o.visitLat, lng: o.visitLng } : null;
