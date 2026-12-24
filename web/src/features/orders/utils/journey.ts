import { paths } from '../../../constants/routes';
import { findBoutique } from '../../../data/boutiques';
import type { Order } from '../../../types/models';
import { formatINR } from '../../../utils/format';
import { ADVANCE_PCT } from '../../../contract';
import { customerStage, orderSplit, stageIndex, workProgress, workProgressLabel } from '../../../utils/orders';

export type JourneyStepState = 'done' | 'current' | 'upcoming';

export type JourneyStep = {
  key: string;
  title: string;
  sub: string;
  state: JourneyStepState;
  /** Inline link after the sub-text, e.g. "Pay now". */
  action?: { label: string; to: string };
};

/** Customer stage index (0 requested … 5 delivered, see STAGE_ORDER) at which each journey step is complete. */
const DONE_AT = {
  booked: 1,
  visited: 2,
  fabric: 2,
  payment: 3,
  stitched: 4,
  outForDelivery: 5,
  delivered: 5,
} as const;

/** Stage index during which the step is in progress. */
const CURRENT_AT: Partial<Record<keyof typeof DONE_AT, number>> = {
  booked: 0,
  visited: 1,
  payment: 2,
  stitched: 3,
  outForDelivery: 4,
};

const stateOf = (key: keyof typeof DONE_AT, stage: number): JourneyStepState => {
  if (stage >= DONE_AT[key]) return 'done';
  return CURRENT_AT[key] === stage ? 'current' : 'upcoming';
};

const join = (...parts: (string | undefined)[]) => parts.filter(Boolean).join(' · ');

/**
 * The 7-step "Order journey" for the Track page, derived from the order's contract status and dates.
 * A cancelled booking shows just "requested → cancelled".
 */
export function buildJourney(o: Order): JourneyStep[] {
  const boutiqueName = findBoutique(o.boutiqueId)?.name ?? 'the boutique';
  if (customerStage(o) === 'cancelled') {
    return [
      { key: 'booked', title: 'Booking requested', sub: join(o.bookedOn, 'Free booking'), state: 'done' },
      {
        key: 'cancelled',
        title: o.status === 'rejected' ? `Declined by ${boutiqueName}` : 'Booking cancelled',
        sub: 'Nothing was charged',
        state: 'done',
      },
    ];
  }
  const stage = stageIndex(customerStage(o));
  const booked = stateOf('booked', stage);
  const progress = workProgress(o);
  const split = orderSplit(o);
  const advance = formatINR(split.advance);
  const balance = formatINR(split.balance);
  const visitSlot = `${o.visit.date} · ${o.visit.time}`;
  const agent = o.deliveryAgent;

  const visited = stateOf('visited', stage);
  const fabric = stateOf('fabric', stage);
  const payment = stateOf('payment', stage);
  const stitched = stateOf('stitched', stage);
  const outForDelivery = stateOf('outForDelivery', stage);
  const delivered = stateOf('delivered', stage);

  return [
    {
      key: 'booked',
      title: booked === 'done' ? `Accepted by ${boutiqueName}` : 'Booking requested',
      sub: join(o.bookedOn, booked === 'done' ? 'Free booking' : `Waiting for ${boutiqueName} to accept`),
      state: booked,
    },
    {
      key: 'visited',
      title: `${visited === 'done' ? 'Tailor visited & verified' : 'Tailor visits & verifies'} ${o.visit.code}`,
      sub: o.measuredOn ?? visitSlot,
      state: visited,
    },
    {
      key: 'fabric',
      title: fabric === 'done' ? 'Fabric collected' : 'Fabric pickup',
      sub:
        fabric === 'done'
          ? join(o.measuredOn, o.fabric?.quantity, o.fabric && 'photos below')
          : 'Your tailor takes the fabric at the visit',
      state: fabric,
    },
    {
      key: 'payment',
      title: `${ADVANCE_PCT}% advance ${advance}`,
      sub:
        payment === 'done'
          ? join(o.paidOn, o.paidWith)
          : payment === 'current'
            ? `Final bill confirmed after measurements · ${balance} at delivery`
            : `Pay ${ADVANCE_PCT}% in the app after measurements · nothing to pay now`,
      state: payment,
      action: payment === 'current' ? { label: 'Pay now', to: paths.pay(o.id) } : undefined,
    },
    {
      key: 'stitched',
      title: stitched === 'done' ? 'Stitching completed' : 'Stitching',
      sub:
        stitched === 'done' && o.stitchedOn
          ? join(o.stitchedOn, 'quality checked')
          : stitched === 'current' && progress
            ? join(workProgressLabel(progress), o.readyBy && `Ready by ${o.readyBy}`)
            : o.readyBy
              ? `Ready by ${o.readyBy}`
              : 'Starts right after the advance',
      state: stitched,
    },
    {
      key: 'outForDelivery',
      title: 'Out for delivery',
      sub:
        outForDelivery === 'upcoming'
          ? 'We’ll share the delivery partner’s details'
          : join(
              o.outForDeliveryAt,
              agent?.name,
              outForDelivery === 'current' && agent ? `~${agent.etaMins} mins` : undefined,
            ),
      state: outForDelivery,
    },
    {
      key: 'delivered',
      title: 'Delivered',
      sub:
        delivered === 'done'
          ? join(o.deliveredOn, o.balance?.method === 'cash' ? `Balance ${balance} in cash` : `Balance ${balance} paid`, o.rating ? `Rated ${o.rating}★` : undefined)
          : outForDelivery === 'current'
            ? o.balance
              ? o.balance.method === 'cash'
                ? `Give ${balance} cash to the delivery partner · check the fit`
                : `Balance ${balance} paid · check the fit`
              : `Pay the ${balance} balance (online or cash) · check the fit`
            : `Pay the ${balance} balance & confirm`,
      state: delivered,
      action:
        outForDelivery === 'current'
          ? o.balance
            ? { label: 'Confirm delivery & rate', to: paths.delivered(o.id) }
            : { label: `Pay ${balance} balance`, to: paths.delivered(o.id) }
          : undefined,
    },
  ];
}
