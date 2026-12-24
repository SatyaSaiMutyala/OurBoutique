import type { StatusHeroProps } from '../../components/orders';
import type { CustomerStage } from '../../contract';
import { ADVANCE_PCT, PLATFORM_SETTINGS } from '../../contract';
import type { Order } from '../../types/models';
import { formatINR } from '../../utils/format';
import { orderSplit, workProgress } from '../../utils/orders';

/** Stage-specific status card at the top of Track order (same copy as the website). */
export function statusHero(order: Order, stage: CustomerStage): Omit<StatusHeroProps, 'right' | 'children'> {
  const split = orderSplit(order);
  const advance = formatINR(split.advance);
  const balance = formatINR(split.balance);
  switch (stage) {
    case 'requested':
      return {
        tone: 'peach',
        icon: 'store',
        eyebrow: 'Booking requested',
        title: `Waiting for ${order.boutique} to accept`,
        message: 'Usually under 15 minutes · No payment yet.',
      };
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
        message: `Pay the ${ADVANCE_PCT}% advance (${advance}) to start stitching · ${balance} at delivery`,
      };
    case 'stitching': {
      const work = workProgress(order);
      return {
        tone: 'lavender',
        icon: 'scissors',
        eyebrow: 'In the workshop',
        title: 'Stitching in progress',
        message: `${work ? `${work.label} · ${work.progress}% · ` : ''}Advance ${advance} paid · ready ${order.readyBy ?? 'soon'}`,
      };
    }
    case 'outForDelivery':
      return {
        tone: 'pink',
        icon: 'truck',
        eyebrow: 'Out for delivery',
        title: `Arriving in ~${order.deliveryEtaMins ?? 20} mins`,
        message: `${order.deliveryAgent ?? 'Our partner'} is on the way · ${
          order.balance?.paidOn
            ? 'balance paid'
            : order.balance?.method === 'cash'
              ? `keep ${balance} cash ready`
              : `pay the ${balance} balance${PLATFORM_SETTINGS.cashOnDelivery ? ' online or in cash' : ''}`
        }`,
        driving: true,
      };
    case 'delivered':
      return {
        tone: 'pink',
        icon: 'check',
        eyebrow: 'Completed',
        title: 'Delivered',
        message: `Delivered on ${order.deliveredOn ?? ''} · Free alteration within 7 days`,
      };
    case 'cancelled':
      return {
        tone: 'peach',
        icon: 'info',
        eyebrow: order.status === 'rejected' ? 'Declined' : 'Cancelled',
        title: order.status === 'rejected' ? `${order.boutique} couldn’t take this booking` : 'Booking cancelled',
        message: 'Nothing was charged',
      };
  }
}
