import { images } from '../assets/images';
import { formatINR } from '../utils/format';
import { orderStage, orderTotal, workProgress } from '../utils/orders';
import type { TimelineEvent, TimelineState } from '../components/orders';
import type { CustomerStage } from '../contract';
import type { Order } from '../types/models';

/** Timeline step that is in progress for each customer stage (all done once delivered). */
const JOURNEY_AT: Record<Exclude<CustomerStage, 'cancelled'>, number> = {
  requested: 1,
  visitScheduled: 2,
  paymentDue: 3,
  stitching: 4,
  outForDelivery: 5,
  delivered: 7,
};

/** The full order journey — booking is free, payment happens after measurements. */
export function orderJourney(order: Order): TimelineEvent[] {
  const stage = orderStage(order);
  const requested: TimelineEvent = { title: 'Booking requested', subtitle: `${order.bookedOn} · Free booking`, state: 'done' };

  if (stage === 'cancelled') {
    return [
      requested,
      {
        title: order.status === 'rejected' ? `Declined by ${order.boutique}` : 'Booking cancelled',
        subtitle: `${order.cancelledOn ? `${order.cancelledOn} · ` : ''}Nothing was charged`,
        state: 'done',
      },
    ];
  }

  const at = JOURNEY_AT[stage];
  const amount = formatINR(orderTotal(order));
  const work = workProgress(order);
  const state = (step: number): TimelineState => (at > step ? 'done' : at === step ? 'current' : 'pending');
  return [
    requested,
    {
      title: `Accepted by ${order.boutique}`,
      subtitle: at === 1 ? 'Waiting for the boutique · usually under 15 minutes' : `Home visit ${order.visit.date} · ${order.visit.time}`,
      state: state(1),
    },
    {
      title: at <= 2 ? 'Home visit & measurements' : 'Measurements taken & fabric collected',
      subtitle: at <= 2 ? `${order.visit.date} · ${order.visit.time} · share code ${order.visit.code}` : `${order.measurements?.takenOn ?? order.visit.date} · by ${order.measurements?.takenBy ?? order.tailor.name}`,
      state: state(2),
    },
    {
      title: at > 3 ? 'Payment done' : 'Payment',
      subtitle: at > 3 ? `${amount} paid · ${order.paidOn ?? ''}` : at === 3 ? `Pay ${amount} to start stitching` : 'Pay after measurements — final bill from your tailor',
      state: state(3),
    },
    {
      title: 'Stitching',
      subtitle:
        at > 4
          ? 'Completed · quality checked'
          : work
            ? `${work.label} · ${work.progress}% · ready ${order.readyBy ?? 'in 3–4 days'}`
            : `Ready ${order.readyBy ?? 'in 3–4 days'}`,
      state: state(4),
    },
    { title: 'Out for delivery', subtitle: order.outForDeliveryAt ?? 'We’ll notify you', state: state(5) },
    { title: 'Delivered', subtitle: order.deliveredOn ? `Delivered · ${order.deliveredOn}` : 'Check fit at your doorstep', state: at > 6 ? 'done' : 'pending' },
  ];
}

/** Fabric collected at the home visit. */
export const orderFabric = {
  photos: [images.fabrics.pink, images.fabrics.blue],
  lines: ['Blouse piece · Pink & Blue', '2 pcs · 1 m each'],
  verifiedLabel: '✓ Verified by you',
};

export const deliveryAgentPhone = '+919876543210';
