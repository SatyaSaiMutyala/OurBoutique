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

export type NavItem = { label: string; to: string; /** Extra paths that mark this item active. */ match: string[] };

export const mainNav: NavItem[] = [
  { label: 'Home', to: paths.home, match: [] },
  { label: 'Boutiques', to: paths.boutiques, match: ['/boutiques', '/book'] },
  { label: 'Bridal & Festive', to: paths.festive, match: ['/festive'] },
  { label: 'Track Order', to: paths.trackLatest, match: ['/track', '/orders'] },
  { label: 'My Account', to: paths.account(), match: ['/account'] },
];

export type FooterLink = { label: string; to: string };
export type FooterColumn = { title: string; links: FooterLink[] };

export const footerColumns: FooterColumn[] = [
  {
    title: 'Customers',
    links: [
      { label: 'Book a tailor', to: paths.boutiques },
      { label: 'Track order', to: paths.trackLatest },
      { label: 'Offers', to: paths.festive },
      { label: 'Saved measurements', to: paths.account('measurements') },
      { label: 'Help centre', to: paths.account('help') },
    ],
  },
  {
    title: 'Styles',
    links: [
      { label: 'Blouses', to: paths.boutiquesFor('blouse') },
      { label: 'Kurtis', to: paths.boutiquesFor('kurti-set') },
      { label: 'Lehengas', to: paths.boutiquesFor('lehenga') },
      { label: 'Gowns', to: paths.boutiquesFor('gown') },
      { label: 'Alterations', to: paths.boutiques },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About us', to: paths.home },
      { label: 'Careers', to: paths.home },
      { label: 'Press', to: paths.home },
      { label: 'Blog', to: paths.festive },
      { label: 'Contact', to: paths.account('help') },
    ],
  },
];

export const LOCATION_LABEL = 'Jubilee Hills, Hyderabad';
export const SUPPORT_PHONE = '+91 40 4567 8900';
