import { images } from '../assets/images';
import type { IconName } from '../components/common/iconPaths';
import { paths } from '../constants/routes';
import type { stitchOptions } from './categories';

/* ── Hero slider ─────────────────────────────────────────────── */

export type HeroSlide = {
  eyebrow: string;
  t1: string;
  t2: string;
  sub: string;
  image: string;
  /** Section background (animated with `transition: background .8s ease`). */
  bg: string;
  /** Purple chip under the photo. */
  tag: string;
};

export const heroSlides: HeroSlide[] = [
  {
    eyebrow: 'STITCHING AT YOUR DOORSTEP',
    t1: 'Perfect fit,',
    t2: 'stitched at home.',
    sub: 'A verified tailor visits you, measures every person, collects your fabric and delivers the finished outfit in 3–4 days.',
    image: images.looks.pinkChikankari,
    bg: 'linear-gradient(120deg,#FDEBF2 0%,#F9D3E2 55%,#F4B9CE 100%)',
    tag: 'Blouses from ₹700',
  },
  {
    eyebrow: 'FASTRACK · 24 WORKING HOURS',
    t1: 'Need it tomorrow?',
    t2: 'We’ve got you.',
    sub: 'Switch on Fastrack for ₹300 and your blouse is stitched, checked and delivered within 24 working hours.',
    image: images.looks.festiveAnarkali,
    bg: 'linear-gradient(120deg,#EEE8FB 0%,#D9CCF5 55%,#C2AEEE 100%)',
    tag: 'Fastrack +₹300',
  },
  {
    eyebrow: 'BRIDAL & FESTIVE EDIT',
    t1: 'Maggam work,',
    t2: 'made for your day.',
    sub: 'Bridal blouses, lehengas and gowns from 120+ boutiques. Up to 25% off during Festive Week.',
    image: images.looks.goldMaggamBride,
    bg: 'linear-gradient(120deg,#FFF1DE 0%,#F9D9B8 55%,#F2BE92 100%)',
    tag: 'Up to 25% off',
  },
];

/** Hero slider auto-advance interval (ms). */
export const HERO_INTERVAL_MS = 5000;

/** Social-proof avatars under the search card. */
export const heroAvatars = [
  images.people.priyaSharma,
  images.people.customerYoung,
  images.people.customerElder,
  images.people.supportAgent,
];

/* ── Search card ─────────────────────────────────────────────── */

export type StitchOption = (typeof stitchOptions)[number];

/** "What to stitch" option → `style` query param of the Boutiques page. */
export const stitchOptionStyle: Record<StitchOption, string> = {
  Blouse: 'blouse',
  'Kurti set': 'kurti-set',
  Lehenga: 'lehenga',
  Gown: 'gown',
};

export const visitOptions = ['Today', 'Tomorrow', 'Wed, 3 Dec'] as const;
export type VisitOption = (typeof visitOptions)[number];

export const DEFAULT_AREA = 'Jubilee Hills';

/* ── Stats strip ─────────────────────────────────────────────── */

export type HomeStat = { icon: IconName; value: string; label: string };

export const homeStats: HomeStat[] = [
  { icon: 'smile', value: '50,000+', label: 'Happy women' },
  { icon: 'scissors', value: '1,200+', label: 'Verified tailors' },
  { icon: 'star', value: '4.8★', label: 'Average rating' },
  { icon: 'zap', value: '24 hrs', label: 'Fastrack delivery' },
];

/* ── How it works (free booking: pay only after the home measurement) ── */

export type HowStep = { icon: IconName; title: string; text: string };

export const howItWorksSteps: HowStep[] = [
  { icon: 'store', title: 'Choose a boutique', text: 'Compare ratings, prices and photos of real work.' },
  { icon: 'image', title: 'Pick your design', text: 'A reference photo and notes — no measuring needed.' },
  {
    icon: 'home',
    title: 'Home visit & measurements',
    text: 'Tailor verifies your visit code, measures everyone for free and collects fabric. You pay only now — the final bill.',
  },
  { icon: 'scissors', title: 'Stitching, tracked live', text: 'See every stage with progress photos.' },
  { icon: 'truck', title: 'Delivered to your door', text: 'Check the fit and rate your tailor. Nothing to pay on delivery.' },
];

/* ── Promo cards ─────────────────────────────────────────────── */

export type HomePromo = {
  badge: string;
  badgeIcon: IconName;
  badgeBg: string;
  badgeFg: string;
  title: string;
  text: string;
  cta: string;
  ctaColor: string;
  bg: string;
  image: string;
  imageAlt: string;
  to: string;
};

export const homePromos: HomePromo[] = [
  {
    badge: 'NEW',
    badgeIcon: 'zap',
    badgeBg: '#FFD15C',
    badgeFg: '#3A2400',
    title: 'Fastrack Stitching',
    text: 'Perfect fit in 24 working hours. Ideal for last-minute functions.',
    cta: 'Book for +₹300 →',
    ctaColor: '#5B45B0',
    bg: 'linear-gradient(90deg,#5B45B0 0%,#8C5CCB 100%)',
    image: images.looks.greenSilkBlouse,
    imageAlt: 'Woman in a green silk blouse',
    to: `${paths.boutiques}?fastrack=1`,
  },
  {
    badge: 'FESTIVE WEEK',
    badgeIcon: 'gift',
    badgeBg: '#FFD7E8',
    badgeFg: '#4A0840',
    title: 'Bridal & Festive Edit',
    text: 'Maggam blouses, lehengas & gowns. Up to 25% off at 120+ boutiques.',
    cta: 'Explore the edit →',
    ctaColor: '#6E0A5E',
    bg: 'linear-gradient(160deg,#8E0A78 0%,#6E0A5E 70%,#4A0840 100%)',
    image: images.looks.goldMaggamBride,
    imageAlt: 'Woman in a gold embroidered blouse',
    to: paths.festive,
  },
];

export const referralAvatars = [images.people.priyaSharma, images.people.customerElder, images.people.customerYoung];

/* ── Top-rated boutiques ─────────────────────────────────────── */

export const HOME_BOUTIQUE_COUNT = 4;
export const TOTAL_BOUTIQUES_NEARBY = 32;

/* ── Style inspiration (masonry spans, design order) ─────────── */

export type LookTile = { lookId: string; colSpan: number; rowSpan: number };

export const homeLookTiles: LookTile[] = [
  { lookId: 'pink-chikankari', colSpan: 2, rowSpan: 2 },
  { lookId: 'green-silk-blouse', colSpan: 1, rowSpan: 1 },
  { lookId: 'gold-maggam-blouse', colSpan: 1, rowSpan: 1 },
  { lookId: 'emerald-zari-blouse', colSpan: 1, rowSpan: 2 },
  { lookId: 'bridal-lehenga', colSpan: 1, rowSpan: 1 },
  { lookId: 'festive-anarkali', colSpan: 1, rowSpan: 1 },
  { lookId: 'maggam-saree-blouse', colSpan: 1, rowSpan: 1 },
  { lookId: 'wine-gown', colSpan: 1, rowSpan: 1 },
];

/* ── Track every stitch ──────────────────────────────────────── */

export const TRACK_DEMO_ORDER_ID = 'MB1024';

export type TrackFeature = { icon: IconName; text: string };

export const trackFeatures: TrackFeature[] = [
  { icon: 'shieldCheck', text: 'Visit code TV1024 on pickup' },
  { icon: 'camera', text: 'Fabric photos you can see' },
  { icon: 'messageCircle', text: 'Chat with your tailor' },
  { icon: 'truck', text: 'Live delivery ETA' },
];

export type TrackStepState = 'done' | 'current' | 'upcoming';
export type TrackStep = { title: string; sub: string; state: TrackStepState };

/** Phone mock-up timeline for #MB1024 — the advance after the home measurement, the balance at delivery. */
export const trackSteps: TrackStep[] = [
  { title: 'Booking confirmed', sub: '3 Dec · 9:30 AM', state: 'done' },
  { title: 'Fabric collected', sub: '3 Dec · 4:30 PM · TV1024', state: 'done' },
  { title: 'Advance ₹600 paid', sub: '40% after measurements · 4:40 PM', state: 'done' },
  { title: 'Stitching completed', sub: '5 Dec', state: 'done' },
  { title: 'Out for delivery', sub: 'Arriving in ~20 mins', state: 'current' },
  { title: 'Delivered', sub: 'Pay ₹900 balance · confirm & rate', state: 'upcoming' },
];

/* ── Testimonials ────────────────────────────────────────────── */

export type Testimonial = { quote: string; name: string; meta: string; avatar: string };

export const testimonials: Testimonial[] = [
  {
    quote:
      'The tailor came home, measured both me and Amma, and the blouses fit perfectly the first time. The visit code made me feel so safe.',
    name: 'Priya Sharma',
    meta: 'Jubilee Hills · Verified order',
    avatar: images.people.priyaSharma,
  },
  {
    quote: 'Booked Fastrack for my cousin’s sangeet at 10 AM — had my blouse by evening the next day. Lifesaver!',
    name: 'Sneha Reddy',
    meta: 'Banjara Hills · Verified order',
    avatar: images.people.customerYoung,
  },
  {
    quote: 'I don’t like going to crowded shops. Now my tailor comes to me and my daughter tracks everything on her phone.',
    name: 'Kamala Rao',
    meta: 'Kukatpally · Verified order',
    avatar: images.people.customerElder,
  },
];

/* ── FAQ ─────────────────────────────────────────────────────── */

export type Faq = { q: string; a: string };

export const homeFaqs: Faq[] = [
  {
    q: 'How does the home visit work?',
    a: 'Pick a slot. The tailor arrives, checks your 6-character visit code (like TV1024), measures every person and photographs your fabric. The measurements are saved to your account. The photos appear in your order instantly.',
  },
  {
    q: 'How much do I pay upfront?',
    a: 'Nothing — booking is free. Once the tailor has measured you at home, you pay the final bill in the app via UPI, card or net banking. Nothing is collected on delivery.',
  },
  {
    q: 'What if the fit isn’t right?',
    a: 'Free alterations within 7 days. Raise it from your order page and the tailor collects it again.',
  },
  {
    q: 'Can I book for my mother or sister?',
    a: 'Yes. Book once — the tailor measures every person at the same home visit, and each gets their own piece, so nothing mixes up.',
  },
  { q: 'What is Fastrack?', a: 'For ₹300 extra, participating boutiques stitch and deliver within 24 working hours.' },
];
