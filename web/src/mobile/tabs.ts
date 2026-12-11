import type { IconName } from '../components/common';
import { paths } from '../constants/routes';

export type Tab = { label: string; icon: IconName; to: string };

/** Same tabs as the app's MainTabs: Home · Orders · (Book) · Rewards · Account. */
export const TABS: Tab[] = [
  { label: 'Home', icon: 'home', to: paths.home },
  { label: 'Orders', icon: 'clipboard', to: paths.account('orders') },
  { label: 'Rewards', icon: 'gift', to: paths.account('rewards') },
  { label: 'Account', icon: 'user', to: paths.account() },
];

export const normalizePath = (pathname: string) => pathname.replace(/\/+$/, '') || '/';

/** Tab roots show the tab bar; pushed screens hide it (like the app's stack over MainTabs). */
export const isTabRoot = (pathname: string) => TABS.some(t => t.to === normalizePath(pathname));
