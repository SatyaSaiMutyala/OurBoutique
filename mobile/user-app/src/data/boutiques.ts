import { useSyncExternalStore } from 'react';
import type { ImageSourcePropType } from 'react-native';
import { images } from '../assets/images';
import { deliveryDaysLabel, reviewsLabel, setRateCard, type BoutiqueCard } from '../contract';
import type { Boutique, Tailor } from '../types/models';
import { coverSource, photoSource } from './boutiqueAssets';

/** The sample boutiques (before Phase 3). Sample orders still point at them until orders come from the API; the tests serve them as the API. */
export const SAMPLE_BOUTIQUES: Boutique[] = [
  {
    id: 'sri-vani',
    name: 'Sri Vani Boutique',
    tagline: 'Blouse specialist',
    address: 'Road No. 10, Jubilee Hills',
    area: 'Jubilee Hills',
    tags: ['Maggam', 'Bridal'],
    categories: ['blouse', 'saree-blouse', 'lehenga', 'kurti-set', 'gown'],
    homeVisitToday: true,
    rating: 4.8,
    reviews: '3.2k',
    distanceKm: 1.2,
    priceFrom: 700,
    visit: 'Visit today',
    deliveryDays: '3–4 days',
    image: images.boutiques.sriVani,
    cover: images.boutiques.sriVaniCover,
    offer: '₹100 off',
    fastrack: true,
  },
  {
    id: 'ritu-designer-studio',
    name: 'Ritu Designer Studio',
    tagline: 'Designer wear',
    address: 'Road No. 45, Jubilee Hills',
    area: 'Jubilee Hills',
    tags: ['Designer', 'Gowns'],
    categories: ['gown', 'kurti-set', 'blouse', 'anarkali'],
    homeVisitToday: true,
    rating: 4.7,
    reviews: '1.8k',
    distanceKm: 1.8,
    priceFrom: 750,
    visit: 'Visit today',
    deliveryDays: '4–5 days',
    image: images.boutiques.rituDesigner,
  },
  {
    id: 'manju-fashion-hub',
    name: 'Manju Fashion Hub',
    tagline: 'Bridal & festive',
    address: 'Road No. 2, Banjara Hills',
    area: 'Banjara Hills',
    tags: ['Kurtis', 'Alterations'],
    categories: ['kurti-set', 'blouse', 'lehenga', 'anarkali'],
    homeVisitToday: false,
    rating: 4.6,
    reviews: '1.2k',
    distanceKm: 2.1,
    priceFrom: 650,
    visit: 'Visit tomorrow',
    deliveryDays: '3–4 days',
    image: images.boutiques.manjuFashion,
    offer: '10% off',
    fastrack: true,
  },
  {
    id: 'trendy-stitches',
    name: 'Trendy Stitches',
    tagline: 'Everyday wear',
    address: 'Film Nagar, Jubilee Hills',
    area: 'Film Nagar',
    tags: ['Everyday', 'Quick'],
    categories: ['blouse', 'kurti-set', 'anarkali'],
    homeVisitToday: true,
    rating: 4.5,
    reviews: '980',
    distanceKm: 2.5,
    priceFrom: 600,
    visit: 'Visit today',
    deliveryDays: '3–4 days',
    image: images.boutiques.trendyStitches,
  },
  {
    id: 'elegant-trends',
    name: 'Elegant Trends',
    tagline: 'Gowns & lehengas',
    address: 'Road No. 12, Banjara Hills',
    area: 'Banjara Hills',
    tags: ['Lehengas'],
    categories: ['lehenga', 'gown', 'blouse'],
    homeVisitToday: false,
    rating: 4.4,
    reviews: '760',
    distanceKm: 3.0,
    priceFrom: 700,
    visit: 'Visit tomorrow',
    deliveryDays: '5–6 days',
    image: images.boutiques.elegantTrends,
  },
  {
    id: 'lakshmi-tailors',
    name: 'Lakshmi Tailors',
    tagline: 'Blouses & alterations',
    address: 'Yousufguda, Jubilee Hills',
    area: 'Yousufguda',
    tags: ['Alterations'],
    categories: ['blouse', 'saree-blouse', 'kurti-set'],
    homeVisitToday: true,
    rating: 4.6,
    reviews: '540',
    distanceKm: 3.4,
    priceFrom: 650,
    visit: 'Visit today',
    deliveryDays: '2–3 days',
    image: images.boutiques.shopInside,
    fastrack: true,
  },
];

/* ─── Live catalogue (GET /api/boutiques) ─────────────────────── */

/**
 * Boutiques customers can book right now, from the API (BoutiqueSync loads them at start, on return to
 * the foreground and on pull-to-refresh). The array is updated in place: read it at use time.
 */
export const boutiques: Boutique[] = [];

/* Screens that list boutiques re-render when the catalogue changes (useBoutiqueCatalogue). */
let version = 0;
const listeners = new Set<() => void>();
/** Re-renders the screens that list boutiques. Call it after a render that applied new data (in an effect), never during one. */
export function notifyBoutiquesChanged() {
  version += 1;
  listeners.forEach(l => l());
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
/** Subscribes the screen to catalogue changes; returns a number that changes with it (use it in memo deps). */
export const useBoutiqueCatalogue = () => useSyncExternalStore(subscribe, () => version);

/** Owner, since, orders done… of each live boutique (the About tab). */
export type BoutiqueOwnerInfo = { owner: string; ownerAvatar?: ImageSourcePropType; since: number; ordersDone: number; onTimePct: number };
const ownerInfo = new Map<string, BoutiqueOwnerInfo>();
export const liveBoutiqueInfo = (id: string) => ownerInfo.get(id);

/** The API's boutique → what the screens show (same shape as before). */
export function toBoutique(card: BoutiqueCard): Boutique {
  setRateCard(card.id, card.rateCard);
  ownerInfo.set(card.id, {
    owner: card.ownerName,
    ownerAvatar: photoSource(card.ownerAvatar),
    since: card.since ?? new Date().getFullYear(),
    ordersDone: card.ordersDone,
    onTimePct: card.onTimePct ?? 0,
  });
  return {
    id: card.id,
    name: card.name,
    tagline: card.tagline ?? '',
    address: card.address,
    area: card.area,
    tags: card.tags,
    categories: card.styles,
    homeVisitToday: card.sameDayVisit,
    rating: card.rating,
    reviews: reviewsLabel(card.reviewsCount),
    distanceKm: card.distanceKm ?? 0,
    priceFrom: card.priceFrom ?? 0,
    visit: card.sameDayVisit ? 'Visit today' : 'Visit tomorrow',
    deliveryDays: deliveryDaysLabel(card.deliveryDays),
    image: photoSource(card.image) ?? images.boutiques.shopInside,
    cover: coverSource(card.image),
    offer: card.offer ?? undefined,
    fastrack: card.fastrack,
  };
}

/** A fresh list from the API replaces the catalogue (then notifyBoutiquesChanged). */
export function applyBoutiques(cards: BoutiqueCard[]) {
  boutiques.splice(0, boutiques.length, ...cards.map(toBoutique));
}

/** A boutique's page from the API updates its entry (or adds one the list didn't have). */
export function applyBoutique(card: BoutiqueCard): Boutique {
  const next = toBoutique(card);
  const i = boutiques.findIndex(b => b.id === card.id);
  if (i >= 0) boutiques[i] = next;
  else boutiques.push(next);
  return next;
}

/** Live boutiques first; sample orders may still name one that isn't live (until Phase 4). Ids match `shared/contract/fixtures.ts`. */
export const findBoutique = (id: string) => boutiques.find(b => b.id === id) ?? SAMPLE_BOUTIQUES.find(b => b.id === id);
export const getBoutique = (id: string) => findBoutique(id) ?? boutiques[0] ?? SAMPLE_BOUTIQUES[0]!;

/** Tailor who visits for each boutique. */
export const boutiqueTailors: Record<string, Tailor> = {
  'sri-vani': { name: 'Lakshmi Devi', rating: 4.8, phone: '+919848012345', avatar: images.people.tailorLakshmi },
  'ritu-designer-studio': { name: 'Ritu', rating: 4.7, phone: '+919848055544', avatar: images.boutiques.rituDesigner },
  'manju-fashion-hub': { name: 'Manju Rani', rating: 4.6, phone: '+919849011122', avatar: images.boutiques.manjuFashion },
  'trendy-stitches': { name: 'Sunitha', rating: 4.5, phone: '+919848098765', avatar: images.boutiques.trendyStitches },
  'lakshmi-tailors': { name: 'Lakshmi Devi', rating: 4.6, phone: '+919848012345', avatar: images.people.tailorLakshmi },
  'elegant-trends': { name: 'Swapna', rating: 4.4, phone: '+919848077788', avatar: images.boutiques.elegantTrends },
};

export const tailorFor = (boutiqueId: string): Tailor => boutiqueTailors[boutiqueId] ?? boutiqueTailors['sri-vani'];

/** "Tailor at work" photos for our first three boutiques, the boutique's own photo after that. */
export function tailorPhoto(b: Boutique): ImageSourcePropType {
  const i = SAMPLE_BOUTIQUES.findIndex(x => x.id === b.id);
  return (i >= 0 ? images.v2.tailors[i] : undefined) ?? b.image;
}
