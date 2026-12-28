import type { MapPin, TripView } from '../../contract';
import { useTripWatch } from '../../services/trip/useTripWatch';
import { LiveTripMap } from './LiveTripMap';

type Props = { orderId: string; boutique: string; trip: TripView; pin: MapPin | null };

/** The live map while the boutique's trip is open: watches the trip only while mounted. */
export function LiveTrip({ orderId, boutique, trip, pin }: Props) {
  const watch = useTripWatch(orderId, true, { trip, pin });
  return <LiveTripMap watch={watch} kind={watch.trip?.kind ?? trip.kind} boutique={boutique} />;
}
