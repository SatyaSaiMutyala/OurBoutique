/**
 * What the signed-in admin may see and change, per module (contract/adminAccess.ts), from /auth/me.
 * The panel hides what they can't open and the buttons they can't use; the server checks every call
 * again (a refused one shows its sentence in the snackbar).
 */
import { useLocation } from 'react-router-dom';
import { useMeQuery } from '../api';
import { canAccess, type AccessLevel, type AdminAccess, type AdminModule } from '../contract';

type Level = Exclude<AccessLevel, 'none'>;

/** Each page's module, by the first part of its address ("/orders/MB1024" → orders). The dashboard has none. */
const MODULE_OF: Record<string, AdminModule> = {
  customers: 'customers',
  boutiques: 'boutiques',
  'delivery-partners': 'deliveryPartners',
  services: 'services',
  orders: 'orders',
  dresses: 'dresses',
  'dress-orders': 'dressOrders',
  money: 'money',
  offers: 'offers',
  content: 'content',
  reviews: 'reviews',
  notifications: 'notifications',
  seo: 'seo',
  settings: 'settings',
  admins: 'admins',
};

export const moduleOfPath = (pathname: string): AdminModule | null => MODULE_OF[pathname.split('/')[1] ?? ''] ?? null;

export function useAccess() {
  const me = useMeQuery().data;
  const access: AdminAccess | null = me?.access ?? null;
  return {
    /** /auth/me has answered. */
    loaded: !!me,
    access,
    can: (module: AdminModule, level: Level = 'view') => canAccess(access, module, level),
  };
}

/** The open page's module may be changed (false while unknown, and on pages with View only). */
export function useCanEditHere() {
  const { pathname } = useLocation();
  const { can } = useAccess();
  const module = moduleOfPath(pathname);
  return module ? can(module, 'edit') : true;
}
