import type { Crumb } from '../../../components/layout';
import { paths } from '../../../constants/routes';

const base: Crumb[] = [
  { label: 'Home', to: paths.home },
  { label: 'My orders', to: paths.account('orders') },
];

/** Home / My orders / #MB1024 [/ page] — the order crumb links to tracking when a page follows it. */
export function orderCrumbs(orderId: string | undefined, page?: string): Crumb[] {
  if (!orderId) return base;
  if (!page) return [...base, { label: `#${orderId}` }];
  return [...base, { label: `#${orderId}`, to: paths.track(orderId) }, { label: page }];
}
