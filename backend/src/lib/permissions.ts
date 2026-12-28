/**
 * What an admin may do: per module None / View / Edit (contract/adminAccess.ts). The role is the
 * starting template; what a super admin set for this admin is stored on top (`admin_users.access`).
 */
export { accessOf, canAccess, ROLE_ACCESS, type AccessLevel, type AdminAccess, type AdminModule } from '../contract/index.js';
