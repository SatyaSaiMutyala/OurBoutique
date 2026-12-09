import { images } from '../assets/images';
import type { IconName } from '../components/common/iconPaths';
import { paths } from '../constants/routes';
import type { LookTile } from './home';

/** Festive Week ends 14 Dec 2026, 23:59:59 local time. */
export const FESTIVE_WEEK_ENDS_AT = new Date(2026, 11, 14, 23, 59, 59);

/** How often the hero countdown refreshes (ms). */
export const COUNTDOWN_TICK_MS = 30_000;

export const festiveHeroImages = {
  main: { src: images.looks.goldMaggamBride, alt: 'Bride in gold maggam blouse' },
  top: { src: images.looks.pinkChikankari, alt: 'Woman in pink chikankari' },
  bottom: { src: images.looks.emeraldZariBlouse, alt: 'Woman in emerald zari blouse' },
} as const;

/** Lookbook section anchor ("View lookbook" scrolls here). */
export const LOOKBOOK_ID = 'lookbook';

export const BRIDAL_FITTING_PATH = paths.boutiquesFor('lehenga');

export type FestiveOffer = {
  code: string;
  title: string;
  text: string;
  image: string;
  /** Boutiques page the offer leads to. */
  to: string;
};

export const festiveOffers: FestiveOffer[] = [
  {
    code: 'FEST25',
    title: 'Flat 25% off',
    text: 'Lehenga choli stitching',
    image: images.looks.bridalLehenga,
    to: paths.boutiquesFor('lehenga'),
  },
  {
    code: 'MAGGAM150',
    title: '₹150 off',
    text: 'Maggam blouses above ₹1,200',
    image: images.looks.maggamSareeBlouse,
    to: paths.boutiquesFor('saree-blouse'),
  },
  {
    code: 'BRIDE',
    title: 'Free home visit',
    text: 'Bridal trial fitting',
    image: images.looks.pinkGown,
    to: paths.boutiquesFor('lehenga'),
  },
];

export type BridalStep = { icon: IconName; title: string; text: string };

export const bridalSteps: BridalStep[] = [
  { icon: 'calendar', title: 'Book 3 weeks ahead', text: 'Reserve your bridal boutique and trial slot.' },
  { icon: 'ruler', title: 'Home measurement', text: 'Bride + family measured in one visit.' },
  { icon: 'scissors', title: 'First trial', text: 'Try on at home, tweak fit and work.' },
  { icon: 'sparkle', title: 'Final fitting', text: 'Finishing, ironing and packing.' },
  { icon: 'heart', title: 'Your big day', text: 'Delivered 3 days before the function.' },
];

/** Lookbook tiles (design order). Titles differ slightly from the Home page. */
export const lookbookTiles: (LookTile & { title: string })[] = [
  { lookId: 'gold-maggam-blouse', title: 'Gold maggam blouse', colSpan: 1, rowSpan: 2 },
  { lookId: 'bridal-lehenga', title: 'Bridal lehenga', colSpan: 1, rowSpan: 1 },
  { lookId: 'pink-chikankari', title: 'Pink chikankari', colSpan: 1, rowSpan: 2 },
  { lookId: 'emerald-zari-blouse', title: 'Emerald zari blouse', colSpan: 1, rowSpan: 1 },
  { lookId: 'green-silk-blouse', title: 'Green silk blouse', colSpan: 1, rowSpan: 1 },
  { lookId: 'festive-anarkali', title: 'Festive anarkali', colSpan: 1, rowSpan: 1 },
  { lookId: 'wine-gown', title: 'Wine gown', colSpan: 1, rowSpan: 1 },
];
