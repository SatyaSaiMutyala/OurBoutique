import { useEffect, useRef } from 'react';
import { useSnackbar } from '../components/feedback';
import { nextShopStatus, shopOrderUpdate } from '../contract';
import { demoTimeline } from './demo';
import { useShopStore } from './shopContext';

/**
 * DEMO ONLY (until the backend sends real events, see docs/ORDER_FLOW.md) — same steps as the customer
 * app: a dress ordered in this session is packed by the boutique, collected by our delivery partner and
 * delivered, one step every `demoTimeline.shopStepMs`.
 */
export function DemoShopDelivery() {
  const { state, dispatch } = useShopStore();
  const { showSuccess } = useSnackbar();
  const announce = useRef(showSuccess);
  useEffect(() => {
    announce.current = showSuccess;
  });

  const moving = state.orders.find(o => o.status !== 'delivered');
  const id = moving?.id;
  const next = moving ? nextShopStatus(moving.status) : null;

  useEffect(() => {
    if (!id || !next) return;
    const timer = window.setTimeout(() => {
      dispatch({ type: 'orders/status', id, status: next });
      announce.current(shopOrderUpdate(id, next));
    }, demoTimeline.shopStepMs);
    return () => window.clearTimeout(timer);
  }, [id, next, dispatch]);

  return null;
}
