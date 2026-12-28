/* GENERATED from shared/contract — do not edit here. Run `node scripts/sync-contract.mjs`. */
/**
 * What each admin may see and change in the admin panel: per module, None / View / Edit.
 *
 * The role is a starting template (Manager, Support); a super admin can change any module for any
 * admin afterwards. A super admin always has everything (so the panel can never be locked out), and
 * adding or changing admin users stays with super admins (nobody can raise their own access): for
 * anyone else Admin users is at most View.
 *
 * The server checks every admin request against this (backend `requireAccess`); the panel hides what
 * an admin can't open and the buttons they can't use.
 */
export type AdminRoleName = 'superAdmin' | 'manager' | 'support';
export type AccessLevel = 'none' | 'view' | 'edit';

export const ADMIN_MODULES = [
  'customers',
  'boutiques',
  'deliveryPartners',
  'services',
  'orders',
  'dresses',
  'dressOrders',
  'money',
  'offers',
  'content',
  'reviews',
  'notifications',
  'seo',
  'settings',
  'admins',
  'activity',
] as const;
export type AdminModule = (typeof ADMIN_MODULES)[number];
export type AdminAccess = Record<AdminModule, AccessLevel>;

/** The panel's words for each module (Admin users → access grid). */
export const ADMIN_MODULE_LABEL: Record<AdminModule, string> = {
  customers: 'Customers',
  boutiques: 'Boutiques',
  deliveryPartners: 'Delivery partners',
  services: 'Services & designs',
  orders: 'Tailoring orders',
  dresses: 'Dresses',
  dressOrders: 'Dress orders',
  money: 'Money & withdrawals',
  offers: 'Offers & rewards',
  content: 'App content',
  reviews: 'Reviews',
  notifications: 'Send notification',
  seo: 'SEO (Google & sharing)',
  settings: 'Settings',
  admins: 'Admin users',
  activity: 'Activity log',
};

/** A module with only View: there is nothing to change on it. */
export const VIEW_ONLY_MODULES: readonly AdminModule[] = ['activity'];

export const ACCESS_LEVEL_LABEL: Record<AccessLevel, string> = { none: 'None', view: 'View', edit: 'Edit' };

const all = (level: AccessLevel): AdminAccess => Object.fromEntries(ADMIN_MODULES.map(m => [m, level])) as AdminAccess;

/** Where each role starts. */
export const ROLE_ACCESS: Record<AdminRoleName, AdminAccess> = {
  superAdmin: { ...all('edit'), activity: 'view' },
  manager: { ...all('edit'), money: 'view', settings: 'view', admins: 'none', activity: 'none' },
  support: { ...all('view'), reviews: 'edit', admins: 'none', activity: 'none' },
};

const RANK: Record<AccessLevel, number> = { none: 0, view: 1, edit: 2 };
const isLevel = (v: unknown): v is AccessLevel => v === 'none' || v === 'view' || v === 'edit';

/**
 * An admin's access: the role's template with what was set for them on top. A super admin always
 * has everything; only a super admin edits admin users; view-only modules stop at View.
 */
export function accessOf(role: AdminRoleName, stored?: unknown): AdminAccess {
  if (role === 'superAdmin') return { ...ROLE_ACCESS.superAdmin };
  const out = { ...ROLE_ACCESS[role] };
  if (stored && typeof stored === 'object') {
    for (const m of ADMIN_MODULES) {
      const v = (stored as Record<string, unknown>)[m];
      if (isLevel(v)) out[m] = v;
    }
  }
  if (out.admins === 'edit') out.admins = 'view';
  for (const m of VIEW_ONLY_MODULES) if (out[m] === 'edit') out[m] = 'view';
  return out;
}

/** At least this much on the module ("view" is also true for Edit). */
export const canAccess = (access: AdminAccess | null | undefined, module: AdminModule, level: Exclude<AccessLevel, 'none'> = 'view') =>
  !!access && RANK[access[module]] >= RANK[level];

/** Only what differs from the role's template is stored (so a template change reaches everyone else). */
export function accessDiff(role: AdminRoleName, access: AdminAccess): Partial<AdminAccess> | null {
  if (role === 'superAdmin') return null;
  const base = accessOf(role);
  const diff: Partial<AdminAccess> = {};
  for (const m of ADMIN_MODULES) if (access[m] !== base[m]) diff[m] = access[m];
  return Object.keys(diff).length ? diff : null;
}
