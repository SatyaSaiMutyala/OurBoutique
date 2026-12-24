import { useEffect, useRef } from 'react';
import { useSnackbar } from '../components/feedback';
import { findBoutique } from '../data/boutiques';
import type { Order } from '../types/models';
import { formatINR } from '../utils/format';
import { ADVANCE_PCT } from '../contract';
import { orderSplit } from '../utils/orders';
import { useStore } from './context';
import { demoPartnerStep, demoPatchFor } from './demo';
import { initialState } from './state';

/** Sample orders keep their snapshot status; everything else was booked in this session. */
const SEEDED = new Set(initialState.orders.map(o => o.id));

/**
 * DEMO ONLY (until the backend sends real events, see docs/ORDER_FLOW.md and `./demo.ts`):
 * the boutique accepts every new booking request; for orders booked in this session the tailor then
 * visits and measures (→ payment due), and after the customer pays works through cutting → stitching
 * → quality check → ready → out for delivery. One timer per order + status; timers are cleared when
 * the order moves on (cancelled, paid …) or on unmount.
 */
export function DemoPartnerAcceptance() {
  const { state, dispatch } = useStore();
  const { showSuccess } = useSnackbar();
  /** `${orderId}:${status}` → pending timer */
  const timers = useRef(new Map<string, number>());
  const latest = useRef({ orders: state.orders, showSuccess });

  useEffect(() => {
    latest.current = { orders: state.orders, showSuccess };
  });

  useEffect(() => {
    const pending = timers.current;
    const due = new Map<string, Order>();
    for (const o of state.orders) {
      const step = demoPartnerStep(o.status);
      if (!step) continue;
      // The boutique answers every request; later partner steps only run for this session's bookings.
      if (o.status !== 'request' && SEEDED.has(o.id)) continue;
      due.set(`${o.id}:${o.status}`, o);
    }
    pending.forEach((timer, key) => {
      if (!due.has(key)) {
        window.clearTimeout(timer);
        pending.delete(key);
      }
    });
    due.forEach((order, key) => {
      const step = demoPartnerStep(order.status);
      if (pending.has(key) || !step) return;
      pending.set(
        key,
        window.setTimeout(() => {
          pending.delete(key);
          const current = latest.current.orders.find(o => o.id === order.id);
          if (current?.status !== order.status) return;
          dispatch({ type: 'orders/event', id: current.id, event: step.event, patch: demoPatchFor(current, step.event) });
          const message = announce(current, step.event.type === 'partnerSetWorkStatus' ? step.event.status : step.event.type);
          if (message) latest.current.showSuccess(message);
        }, step.afterMs),
      );
    });
  }, [dispatch, state.orders]);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach(t => window.clearTimeout(t));
      pending.clear();
    };
  }, []);

  return null;
}

/** Snackbar for the key moments of the demo journey (null = silent step). */
function announce(o: Order, what: string): string | null {
  const boutique = findBoutique(o.boutiqueId)?.name ?? 'Your boutique';
  switch (what) {
    case 'partnerAccept':
      return `${boutique} accepted your booking · visit ${o.visit.date}, ${o.visit.time}`;
    case 'partnerSubmitMeasurements':
      return `Measurements added by ${o.tailor.name} · pay the ${ADVANCE_PCT}% advance ${formatINR(orderSplit(o).advance)} to start stitching`;
    case 'stitching':
      return `#${o.id} · stitching has started`;
    case 'ready':
      return `#${o.id} is stitched and quality-checked · ready for delivery`;
    case 'partnerHandover':
      return `#${o.id} is out for delivery · arriving in ~20 mins · balance ${formatINR(orderSplit(o).balance)} due`;
    default:
      return null;
  }
}
