import { images } from '../assets/images';
import type { Boutique, Tailor } from '../types/models';

export const boutiques: Boutique[] = [
  {
    id: 'sri-vani',
    name: 'Sri Vani Boutique',
    tagline: 'Blouse specialist',
    address: 'Road No. 10, Jubilee Hills',
    rating: 4.8,
    reviews: '3.2k',
    distanceKm: 1.2,
    priceFrom: 700,
    visit: 'Visit today',
    deliveryDays: '3–4 days',
    image: images.boutiques.sriVani,
    cover: images.boutiques.sriVaniCover,
    offer: '₹100 OFF',
    fastrack: true,
  },
  {
    id: 'ritu-designer-studio',
    name: 'Ritu Designer Studio',
    tagline: 'Designer wear',
    address: 'Road No. 45, Jubilee Hills',
    rating: 4.7,
    reviews: '1.8k',
    distanceKm: 1.8,
    priceFrom: 700,
    visit: 'Visit tomorrow',
    deliveryDays: '4–5 days',
    image: images.boutiques.rituDesigner,
  },
  {
    id: 'manju-fashion-hub',
    name: 'Manju Fashion Hub',
    tagline: 'Bridal & festive',
    address: 'Film Nagar',
    rating: 4.6,
    reviews: '1.2k',
    distanceKm: 2.1,
    priceFrom: 700,
    visit: 'Visit today',
    deliveryDays: '3–4 days',
    image: images.boutiques.manjuFashion,
    offer: '10% OFF',
    fastrack: true,
  },
  {
    id: 'trendy-stitches',
    name: 'Trendy Stitches',
    tagline: 'Everyday wear',
    address: 'Banjara Hills',
    rating: 4.5,
    reviews: '980',
    distanceKm: 2.5,
    priceFrom: 700,
    visit: 'Visit today',
    deliveryDays: '4–5 days',
    image: images.boutiques.trendyStitches,
  },
  {
    id: 'elegant-trends',
    name: 'Elegant Trends',
    tagline: 'Gowns & lehengas',
    address: 'Madhapur',
    rating: 4.4,
    reviews: '760',
    distanceKm: 3.0,
    priceFrom: 700,
    visit: 'Visit Fri',
    deliveryDays: '5–6 days',
    image: images.boutiques.elegantTrends,
  },
];

/** Ids match `shared/contract/fixtures.ts` (boutiqueId). */
export const findBoutique = (id: string) => boutiques.find(b => b.id === id);
export const getBoutique = (id: string) => findBoutique(id) ?? boutiques[0];

/** Tailor who visits for each boutique. */
export const boutiqueTailors: Record<string, Tailor> = {
  'sri-vani': { name: 'Lakshmi Devi', rating: 4.8, avatar: images.people.tailorLakshmi },
  'ritu-designer-studio': { name: 'Ritu', rating: 4.7, avatar: images.boutiques.rituDesigner },
  'manju-fashion-hub': { name: 'Manju Rani', rating: 4.6, avatar: images.boutiques.manjuFashion },
  'trendy-stitches': { name: 'Sunitha', rating: 4.5, avatar: images.boutiques.trendyStitches },
  'elegant-trends': { name: 'Swapna', rating: 4.4, avatar: images.boutiques.elegantTrends },
};

export const tailorFor = (boutiqueId: string): Tailor => boutiqueTailors[boutiqueId] ?? boutiqueTailors['sri-vani'];
