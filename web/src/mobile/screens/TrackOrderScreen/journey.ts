import { ADVANCE_PCT, type CustomerStage } from '../../../contract';
import { findBoutique } from '../../../data/boutiques';
import type { Order } from '../../../types/models';
import { formatINR } from '../../../utils/format';
import { customerStage, orderSplit, workProgress } from '../../../utils/orders';
import type { IconName } from '../../../components/common';
import type { BrandTone } from './ui';

/** Steps in the Track order status card. */
export const ORDER_STEPS = ['Booked', 'Measured', 'Stitching', 'Out', 'Delivered'] as const;

const STEP_INDEX: Record<CustomerStage, number> = {
  requested: 0,
  visitScheduled: 0,
  paymentDue: 1,
  stitching: 2,
  outForDelivery: 3,
  delivered: 4,
  cancelled: 0,
};

/** Position of a stage in `ORDER_STEPS`. */
export const stepIndex = (stage: CustomerStage) => STEP_INDEX[stage];

export const boutiqueName = (o: Order) => findBoutique(o.boutiqueId)?.name ?? 'the boutique';

export type TimelineState = 'done' | 'current' | 'pending';
export type TimelineEvent = { title: string; subtitle: string; state: TimelineState };

/** Timeline step in progress for each customer stage (all done once delivered). */
const JOURNEY_AT: Record<Exclude<CustomerStage, 'cancelled'>, number> = {
  requested: 1,
  visitScheduled: 2,
  paymentDue: 3,
  stitching: 4,
  outForDelivery: 5,
  delivered: 7,
};

/** The full order journey — booking is free, payment happens after measurements (app: orderJourney). */
export function orderJourney(order: Order): TimelineEvent[] {
  const stage = customerStage(order);
  const boutique = boutiqueName(order);
  const requested: TimelineEvent = { title: 'Booking requested', subtitle: `${order.bookedOn} · Free booking`, state: 'done' };

  if (stage === 'cancelled') {
    return [
      requested,
      {
        title: order.status === 'rejected' ? `Declined by ${boutique}` : 'Booking cancelled',
        subtitle: 'Nothing was charged',
        state: 'done',
      },
    ];
  }

  const at = JOURNEY_AT[stage];
  const { advance, balance } = orderSplit(order);
  const amount = formatINR(advance);
  const rest = formatINR(balance);
  const work = workProgress(order);
  const state = (step: number): TimelineState => (at > step ? 'done' : at === step ? 'current' : 'pending');
  return [
    requested,
    {
      title: `Accepted by ${boutique}`,
      subtitle: at === 1 ? 'Waiting for the boutique · usually under 15 minutes' : `Home visit ${order.visit.date} · ${order.visit.time}`,
      state: state(1),
    },
    {
      title: at <= 2 ? 'Home visit & measurements' : 'Measurements taken & fabric collected',
      subtitle:
        at <= 2
          ? `${order.visit.date} · ${order.visit.time} · share code ${order.visit.code}`
          : `${order.measuredOn ?? order.visit.date} · by ${order.tailor.name}`,
      state: state(2),
    },
    {
      title: at > 3 ? `${ADVANCE_PCT}% advance paid` : `${ADVANCE_PCT}% advance`,
      subtitle:
        at > 3
          ? `${amount} paid · ${order.paidOn ?? ''}`
          : at === 3
            ? `Pay ${amount} to start stitching · ${rest} at delivery`
            : `Pay ${ADVANCE_PCT}% after measurements — final bill from your tailor`,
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
    {
      title: 'Delivered',
      subtitle: order.deliveredOn
        ? `Delivered · ${order.deliveredOn} · balance ${rest} ${order.balance?.method === 'cash' ? 'in cash' : 'paid'}`
        : order.balance
          ? order.balance.method === 'cash'
            ? `Give ${rest} cash to the delivery partner`
            : `Balance ${rest} paid · check fit at your doorstep`
          : `Pay the ${rest} balance (online or cash) · check fit`,
      state: at > 6 ? 'done' : 'pending',
    },
  ];
}

export type StatusHeroContent = { tone: BrandTone; icon: IconName; eyebrow: string; title: string; message: string; driving?: boolean };

/** Stage-specific status card at the top of the Track screen. */
export function statusHero(order: Order, stage: CustomerStage, amount: string): StatusHeroContent {
  const boutique = boutiqueName(order);
  switch (stage) {
    case 'requested':
      return { tone: 'peach', icon: 'store', eyebrow: 'Booking requested', title: `Waiting for ${boutique} to accept`, message: 'Usually under 15 minutes · No payment yet.' };
    case 'visitScheduled':
      return {
        tone: 'peach',
        icon: 'home',
        eyebrow: 'Home visit booked',
        title: `Tailor visit · ${order.visit.date}`,
        message: `${order.visit.time} · ${order.tailor.name} will take measurements & collect fabric. No payment yet.`,
      };
    case 'paymentDue':
      return {
        tone: 'pink',
        icon: 'ruler',
        eyebrow: 'Advance due',
        title: 'Measurements done',
        message: `Pay ${amount} (${ADVANCE_PCT}%) to start stitching · ${formatINR(orderSplit(order).balance)} at delivery`,
      };
    case 'stitching': {
      const work = workProgress(order);
      return {
        tone: 'lavender',
        icon: 'scissors',
        eyebrow: 'In the workshop',
        title: 'Stitching in progress',
        message: `${work ? `${work.label} · ${work.progress}% · ` : ''}Advance ${amount} paid · ready ${order.readyBy ?? 'soon'}`,
      };
    }
    case 'outForDelivery':
      return {
        tone: 'pink',
        icon: 'truck',
        eyebrow: 'Out for delivery',
        title: `Arriving in ~${order.deliveryAgent?.etaMins ?? 20} mins`,
        message: `${order.deliveryAgent?.name ?? 'Our partner'} is on the way · ${
          order.balance
            ? order.balance.method === 'cash'
              ? `keep ${formatINR(orderSplit(order).balance)} cash ready`
              : 'balance paid'
            : `balance ${formatINR(orderSplit(order).balance)} due`
        }`,
        driving: true,
      };
    case 'delivered':
      return { tone: 'pink', icon: 'check', eyebrow: 'Completed', title: 'Delivered', message: `Delivered on ${order.deliveredOn ?? ''} · Free alteration within 7 days` };
    case 'cancelled':
      return {
        tone: 'peach',
        icon: 'info',
        eyebrow: order.status === 'rejected' ? 'Declined' : 'Cancelled',
        title: order.status === 'rejected' ? `${boutique} couldn’t take this booking` : 'Booking cancelled',
        message: 'Nothing was charged',
      };
  }
}
