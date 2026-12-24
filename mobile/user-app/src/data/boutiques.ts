import type { ImageSourcePropType } from 'react-native';
import { images } from '../assets/images';
import type { Boutique, Tailor } from '../types/models';

export const boutiques: Boutique[] = [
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

/** Ids match `shared/contract/fixtures.ts` (boutiqueId). */
export const findBoutique = (id: string) => boutiques.find(b => b.id === id);
export const getBoutique = (id: string) => findBoutique(id) ?? boutiques[0];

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
  const i = boutiques.findIndex(x => x.id === b.id);
  return (i >= 0 ? images.v2.tailors[i] : undefined) ?? b.image;
}
