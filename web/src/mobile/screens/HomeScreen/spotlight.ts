import { paths } from '../../../constants/routes';
import { findBoutique } from '../../../data/boutiques';
import type { Order } from '../../../types/models';
import { formatINR } from '../../../utils/format';
import { customerStage, orderTotal } from '../../../utils/orders';

/** Home banner copy for the order that needs attention (same copy as the app). */
export function spotlightCopy(order: Order) {
  switch (customerStage(order)) {
    case 'paymentDue':
      return { title: `#${order.id} measured · pay ${formatINR(orderTotal(order))}`, action: 'Pay' };
    case 'outForDelivery':
      return { title: `#${order.id} is out for delivery`, action: 'Track' };
    case 'requested':
      return { title: `Waiting for ${findBoutique(order.boutiqueId)?.name ?? 'the boutique'} to accept`, action: 'View' };
    case 'visitScheduled':
      return { title: `Tailor visit ${order.visit.date} · ${order.visit.time}`, action: 'View' };
    default:
      return { title: `#${order.id} is being stitched`, action: 'Track' };
  }
}

/** Payment due → Payment; anything else → Track order. */
export const spotlightTo = (order: Order) =>
  customerStage(order) === 'paymentDue' ? paths.pay(order.id) : paths.track(order.id);
