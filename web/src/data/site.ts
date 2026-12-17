import type { IconName } from '../components/common/iconPaths';
import { paths } from '../constants/routes';

export const BRAND_NAME = 'My Style Boutique';

export type MarqueeItem = { icon: IconName; text: string };

/** Announcement bar (rendered twice for the seamless marquee loop). */
export const marqueeItems: MarqueeItem[] = [
  { icon: 'zap', text: 'Fastrack stitching in 24 working hours' },
  { icon: 'tag', text: 'Use FIRST100 for ₹100 off your first order' },
  { icon: 'home', text: 'Free home visit on orders from ₹1,500' },
  { icon: 'shieldCheck', text: 'Secure visit code for every pickup' },
  { icon: 'gift', text: 'Festive Week: up to 25% off at 120+ boutiques' },
];

export type NavItem = {
  label: string;
  to: string;
  /** Extra paths that mark this item active. */
  match: string[];
  /** Always shown on the pink pill (Shop Dresses — same as the app tab bar). */
  pill?: boolean;
};

/** Same five destinations as the app's bottom tab bar (web/src/mobile/tabs.ts). */
export const mainNav: NavItem[] = [
  { label: 'Home', to: paths.home, match: ['/festive', '/search'] },
  { label: 'Tailoring', to: paths.tailoring, match: ['/tailoring', '/book', '/orders', '/track'] },
  { label: 'Shop Dresses', to: paths.shop, match: ['/shop', '/cart', '/checkout'], pill: true },
  { label: 'Boutiques', to: paths.boutiques, match: ['/boutiques'] },
  { label: 'My Account', to: paths.account(), match: ['/account', '/saved', '/login'] },
];

export type FooterLink = { label: string; to: string };
export type FooterColumn = { title: string; links: FooterLink[] };

export const footerColumns: FooterColumn[] = [
  {
    title: 'Customers',
    links: [
      { label: 'Book a tailor', to: paths.tailoring },
      { label: 'Shop dresses', to: paths.shop },
      { label: 'My bag', to: paths.cart },
      { label: 'Saved dresses', to: paths.saved },
      { label: 'Track order', to: paths.trackLatest },
      { label: 'My measurements', to: paths.account('measurements') },
      { label: 'Help centre', to: paths.account('help') },
    ],
  },
  {
    title: 'Styles',
    links: [
      { label: 'Blouses', to: paths.tailoringFor('blouse') },
      { label: 'Kurtis', to: paths.tailoringFor('kurti-set') },
      { label: 'Saree blouses', to: paths.tailoringFor('saree-blouse') },
      { label: 'Lehengas', to: paths.tailoringFor('lehenga') },
      { label: 'Gowns', to: paths.tailoringFor('gown') },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'How it works', to: `${paths.home}#how` },
      { label: 'Customer stories', to: `${paths.home}#stories` },
      { label: 'FAQs', to: `${paths.home}#faq` },
      { label: 'Festive edit', to: paths.festive },
      { label: 'Contact us', to: paths.account('help') },
    ],
  },
];

export const LOCATION_LABEL = 'Jubilee Hills, Hyderabad';
export const SUPPORT_PHONE = '+91 40 4567 8900';
