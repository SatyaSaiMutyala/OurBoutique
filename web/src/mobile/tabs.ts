import type { IconName } from '../components/common';
import { paths } from '../constants/routes';

export type TabKey = 'home' | 'tailoring' | 'shop' | 'boutiques' | 'account';
export type Tab = { key: TabKey; label: string; icon: IconName; to: string };

/** Bottom tabs of the redesign (web/design/mobile-v2): Home · Tailoring · Shop Dresses · Boutiques · My Account. */
export const TABS: Tab[] = [
  { key: 'home', label: 'Home', icon: 'homeFilled', to: paths.home },
  { key: 'tailoring', label: 'Tailoring', icon: 'scissors', to: paths.tailoring },
  { key: 'shop', label: 'Shop Dresses', icon: 'bag', to: paths.shop },
  { key: 'boutiques', label: 'Boutiques', icon: 'shopFront', to: paths.boutiques },
  { key: 'account', label: 'My Account', icon: 'user', to: paths.account() },
];

export const normalizePath = (pathname: string) => pathname.replace(/\/+$/, '') || '/';

/** Which tab a path belongs to (highlighted in the bar). */
export function tabFor(pathname: string): TabKey {
  const p = normalizePath(pathname);
  if (p === '/' || p === '/festive' || p === '/search') return 'home';
  if (p.startsWith('/tailoring') || p.startsWith('/book')) return 'tailoring';
  if (p.startsWith('/shop') || p === '/cart' || p === '/checkout') return 'shop';
  if (p.startsWith('/boutiques')) return 'boutiques';
  return 'account';
}

/**
 * Screens with their own bottom action bar (sticky CTA) hide the tab bar; every other screen shows it
 * (the design shows it on Home, Book Tailor and Shop by Category).
 */
const FOOTER_SCREENS = [
  /^\/book(\/|$)/,
  /^\/boutiques\/[^/]+$/,
  /^\/shop\/product\//,
  /^\/cart$/,
  /^\/checkout$/,
  /^\/orders\/[^/]+(\/pay|\/delivered|\/confirmed)?$/,
  /^\/login$/,
];

export const showsTabBar = (pathname: string) => !FOOTER_SCREENS.some(re => re.test(normalizePath(pathname)));

/** @deprecated kept for older tests: tab roots of the first phone UI. */
export const isTabRoot = (pathname: string) => TABS.some(t => t.to === normalizePath(pathname));
