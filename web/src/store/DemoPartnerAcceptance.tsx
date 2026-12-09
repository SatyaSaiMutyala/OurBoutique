import { useEffect, useRef } from 'react';
import { useSnackbar } from '../components/feedback';
import { DEMO_PARTNER_ACCEPTS_AFTER_MS } from '../contract';
import { findBoutique } from '../data/boutiques';
import type { Order } from '../types/models';
import { useStore } from './context';

/**
 * DEMO ONLY (until the backend sends real events, see docs/ORDER_FLOW.md): the boutique
 * accepts every new booking request after `DEMO_PARTNER_ACCEPTS_AFTER_MS`.
 * One timer per order id; timers are cleared when the request is no longer pending or on unmount.
 */
export function DemoPartnerAcceptance() {
  const { state, dispatch } = useStore();
  const { showSuccess } = useSnackbar();
  /** order id → pending timer */
  const timers = useRef(new Map<string, number>());
  const latest = useRef({ orders: state.orders, showSuccess });

  useEffect(() => {
    latest.current = { orders: state.orders, showSuccess };
  });

  useEffect(() => {
    const pending = timers.current;
    for (const order of state.orders) {
      const scheduled = pending.has(order.id);
      if (order.status === 'request' && !scheduled) {
        const id = order.id;
        pending.set(
          id,
          window.setTimeout(() => {
            pending.delete(id);
            const current = latest.current.orders.find(o => o.id === id);
            if (current?.status !== 'request') return;
            dispatch({ type: 'orders/event', id, event: { type: 'partnerAccept' } });
            latest.current.showSuccess(acceptedMessage(current));
          }, DEMO_PARTNER_ACCEPTS_AFTER_MS),
        );
      } else if (order.status !== 'request' && scheduled) {
        // Cancelled (or otherwise moved on) before the boutique answered.
        window.clearTimeout(pending.get(order.id));
        pending.delete(order.id);
      }
    }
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

const acceptedMessage = (o: Order) =>
  `${findBoutique(o.boutiqueId)?.name ?? 'Your boutique'} accepted your booking · visit ${o.visit.date}, ${o.visit.time}`;
