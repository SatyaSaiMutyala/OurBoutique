import { images } from '../assets/images';
// App photos (same files as src/mobile/assets.ts) — imported by path so web data stays independent of the phone UI.
import appOrderBlouse from '../assets/images/app/orders/blouse.jpg';
import appOrderGown from '../assets/images/app/orders/gown.jpg';
import appOrderKurthi from '../assets/images/app/orders/kurthi-set.jpg';
import appOrderLehenga from '../assets/images/app/orders/lehenga-choli.jpg';
import appReference1 from '../assets/images/app/designs/reference-1.jpg';
import appReference2 from '../assets/images/app/designs/reference-2.jpg';
import appReference3 from '../assets/images/app/designs/reference-3.jpg';
import { SERVICES, SERVICE_ITEMS, rateCardOf, type RateCard } from '../contract';
import type { Boutique, BoutiqueService, Review } from '../types/models';

/** Photo per admin service (a type such as Anarkali uses its own when there is one). */
const SERVICE_IMAGES: Record<string, string> = {
  blouse: images.categories.blouses,
  kurthi: images.categories.kurtiSets,
  anarkali: images.categories.anarkalis,
  'saree-blouse': images.categories.sareeBlouses,
  lehenga: images.categories.lehengas,
  gown: images.categories.gowns,
};

/** "Medium +₹200 · Heavy +₹400" — the boutique's design charges for a service. */
function designNote(card: RateCard, serviceId: string): string {
  const levels = SERVICES.find(sv => sv.id === serviceId)?.designLevels ?? [];
  const extras = levels.filter(l => l.kind === 'extra').map(l => `${l.name.replace(/ Design$/, '')} +₹${(card.designCharges[serviceId]?.[l.id] ?? 0).toLocaleString('en-IN')}`);
  return extras.length ? extras.join(' · ') : 'Design discussed at the visit';
}

/**
 * Services & prices (design "Pricing Details"): everything the admin offers (types such as
 * Anarkali replace their service), at this boutique's starting prices. The final bill is
 * confirmed at the home visit.
 */
const servicesOf = (boutiqueId: string): BoutiqueService[] => {
  const card = rateCardOf(boutiqueId);
  return SERVICE_ITEMS.filter(item => (card.prices[item.id] ?? 0) > 0).map(item => ({
    id: item.id,
    name: item.name,
    serviceId: item.serviceId,
    price: card.prices[item.id],
    note: designNote(card, item.serviceId),
    image: SERVICE_IMAGES[item.id] ?? SERVICE_IMAGES[item.serviceId] ?? images.categories.blouses,
  }));
};

const reviews: Review[] = [
  {
    id: 'rv1',
    name: 'Priya S.',
    avatar: images.people.priyaSharma,
    rating: 5,
    text: 'Perfect fitting for both me and Amma. Loved the latkans!',
  },
  {
    id: 'rv2',
    name: 'Sneha R.',
    avatar: images.people.customerYoung,
    rating: 5,
    text: 'Fastrack blouse delivered next day — neat maggam work.',
  },
];

const gallery = [
  images.boutiques.shopInside,
  images.looks.goldMaggamBride,
  images.looks.bridePortrait,
  images.looks.pinkChikankari,
  images.looks.emeraldZariBlouse,
  images.categories.sareeBlouses,
  images.looks.maggamSareeBlouse,
  appReference1,
  images.looks.redBlouse,
  appOrderBlouse,
  images.looks.bridalLehenga,
  appReference2,
];

export const boutiques: Boutique[] = [
  {
    id: 'sri-vani',
    name: 'Sri Vani Boutique',
    owner: 'Lakshmi Devi',
    ownerAvatar: images.people.lakshmiDevi,
    address: 'Road No. 10, Jubilee Hills',
    area: 'Jubilee Hills',
    since: 2014,
    rating: 4.8,
    reviewsCount: 3200,
    reviewsLabel: '3.2k',
    distanceKm: 1.2,
    priceFrom: 700,
    tags: ['Maggam', 'Bridal'],
    offer: '₹100 off',
    fastrack: true,
    homeVisitToday: true,
    deliveryDays: '3–4 days',
    ordersDone: 1240,
    onTimePct: 98,
    categories: ['blouse', 'saree-blouse', 'lehenga', 'kurti-set', 'gown'],
    image: images.boutiques.sriVani,
    gallery,
    services: servicesOf('sri-vani'),
    reviews,
  },
  {
    id: 'ritu-designer-studio',
    name: 'Ritu Designer Studio',
    owner: 'Ritu Sharma',
    ownerAvatar: images.people.customerYoung,
    address: 'Road No. 45, Jubilee Hills',
    area: 'Jubilee Hills',
    since: 2016,
    rating: 4.7,
    reviewsCount: 1800,
    reviewsLabel: '1.8k',
    distanceKm: 1.8,
    priceFrom: 750,
    tags: ['Designer', 'Gowns'],
    fastrack: false,
    homeVisitToday: true,
    deliveryDays: '4–5 days',
    ordersDone: 860,
    onTimePct: 96,
    categories: ['gown', 'kurti-set', 'blouse', 'anarkali'],
    image: images.boutiques.rituDesignerStudio,
    gallery: [images.boutiques.rituDesignerStudio, images.looks.wineGown, images.looks.pinkGown, images.looks.pinkKurti, images.looks.pinkChikankari, images.categories.gowns, appOrderGown, images.looks.festiveAnarkali, appReference3, images.looks.bridePortrait],
    services: servicesOf('ritu-designer-studio'),
    reviews,
  },
  {
    id: 'manju-fashion-hub',
    name: 'Manju Fashion Hub',
    owner: 'Manju Rani',
    ownerAvatar: images.people.customerElder,
    address: 'Road No. 2, Banjara Hills',
    area: 'Banjara Hills',
    since: 2012,
    rating: 4.6,
    reviewsCount: 1200,
    reviewsLabel: '1.2k',
    distanceKm: 2.1,
    priceFrom: 650,
    tags: ['Kurtis', 'Alterations'],
    offer: '10% off',
    fastrack: true,
    homeVisitToday: false,
    deliveryDays: '3–4 days',
    ordersDone: 1020,
    onTimePct: 95,
    categories: ['kurti-set', 'blouse', 'lehenga', 'anarkali'],
    image: images.boutiques.manjuFashionHub,
    gallery: [images.boutiques.manjuFashionHub, images.looks.bridalLehenga, images.looks.festiveAnarkali, images.looks.pinkKurti, images.looks.greenSilkBlouse, images.categories.kurtiSets, appOrderKurthi, images.categories.anarkalis, images.looks.redBlouse, appOrderLehenga, images.looks.pinkChikankari],
    services: servicesOf('manju-fashion-hub'),
    reviews,
  },
  {
    id: 'trendy-stitches',
    name: 'Trendy Stitches',
    owner: 'Sunitha',
    ownerAvatar: images.people.customerYoung,
    address: 'Film Nagar, Jubilee Hills',
    area: 'Film Nagar',
    since: 2018,
    rating: 4.5,
    reviewsCount: 980,
    reviewsLabel: '980',
    distanceKm: 2.5,
    priceFrom: 600,
    tags: ['Everyday', 'Quick'],
    fastrack: false,
    homeVisitToday: true,
    deliveryDays: '3–4 days',
    ordersDone: 640,
    onTimePct: 94,
    categories: ['blouse', 'kurti-set', 'anarkali'],
    image: images.boutiques.trendyStitches,
    gallery: [images.boutiques.trendyStitches, images.looks.festiveAnarkali, images.looks.greenSilkBlouse, images.looks.redBlouse, images.looks.pinkKurti, images.categories.blouses, appReference2, images.looks.pinkChikankari, images.looks.maggamSareeBlouse],
    services: servicesOf('trendy-stitches'),
    reviews,
  },
  {
    id: 'elegant-trends',
    name: 'Elegant Trends',
    owner: 'Swapna',
    ownerAvatar: images.people.customerElder,
    address: 'Road No. 12, Banjara Hills',
    area: 'Banjara Hills',
    since: 2015,
    rating: 4.4,
    reviewsCount: 760,
    reviewsLabel: '760',
    distanceKm: 3.0,
    priceFrom: 700,
    tags: ['Lehengas'],
    fastrack: false,
    homeVisitToday: false,
    deliveryDays: '5–6 days',
    ordersDone: 520,
    onTimePct: 93,
    categories: ['lehenga', 'gown', 'blouse'],
    image: images.boutiques.elegantTrends,
    gallery: [images.boutiques.elegantTrends, images.looks.bridalLehenga, images.looks.wineGown, images.looks.goldMaggamBride, images.looks.bridePortrait, images.categories.lehengas, appOrderLehenga, images.looks.pinkGown, appReference1, images.looks.festiveAnarkali, images.categories.gowns],
    services: servicesOf('elegant-trends'),
    reviews,
  },
  {
    id: 'lakshmi-tailors',
    name: 'Lakshmi Tailors',
    owner: 'Lakshmi Devi',
    ownerAvatar: images.people.lakshmiDevi,
    address: 'Yousufguda, Jubilee Hills',
    area: 'Yousufguda',
    since: 2010,
    rating: 4.6,
    reviewsCount: 540,
    reviewsLabel: '540',
    distanceKm: 3.4,
    priceFrom: 650,
    tags: ['Alterations'],
    fastrack: true,
    homeVisitToday: true,
    deliveryDays: '2–3 days',
    ordersDone: 1460,
    onTimePct: 97,
    categories: ['blouse', 'saree-blouse', 'kurti-set'],
    image: images.boutiques.shopInside,
    gallery: [images.boutiques.shopInside, images.looks.maggamSareeBlouse, images.looks.redBlouse, images.looks.emeraldZariBlouse, images.looks.greenSilkBlouse, images.categories.sareeBlouses, appOrderBlouse, images.categories.blouses, appReference3, images.looks.pinkKurti],
    services: servicesOf('lakshmi-tailors'),
    reviews,
  },
];

/** "32 boutiques near you" — the list shows the top six. */
export const BOUTIQUES_NEARBY = 32;

export const findBoutique = (id: string | null | undefined) => boutiques.find(b => b.id === id);
