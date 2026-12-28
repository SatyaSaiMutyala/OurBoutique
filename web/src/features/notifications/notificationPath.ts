import { paths } from '../../constants/routes';
import type { PushData } from '../../contract';

/** Where a notification opens on the website (null: nothing to open, e.g. an offer). */
export function notificationPath(data: PushData | null): string | null {
  if (!data?.id) return null;
  if (data.kind === 'order') return paths.track(data.id);
  if (data.kind === 'dressOrder') return paths.shopOrder(data.id);
  return null;
}
