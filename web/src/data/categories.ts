import { images } from '../assets/images';
import type { StyleCategory } from '../types/models';

/** "Shop by style" — Home page, in design order. */
export const styleCategories: StyleCategory[] = [
  { id: 'blouse', name: 'Blouses', priceFrom: 700, image: images.categories.blouses },
  { id: 'kurti-set', name: 'Kurti sets', priceFrom: 1000, image: images.categories.kurtiSets },
  { id: 'lehenga', name: 'Lehengas', priceFrom: 2000, image: images.categories.lehengas },
  { id: 'gown', name: 'Gowns', priceFrom: 1800, image: images.categories.gowns },
  { id: 'saree-blouse', name: 'Saree blouses', priceFrom: 700, image: images.categories.sareeBlouses },
  { id: 'anarkali', name: 'Anarkalis', priceFrom: 1500, image: images.categories.anarkalis },
];

/** "What to stitch" select in the Home search card. */
export const stitchOptions = ['Blouse', 'Kurti set', 'Lehenga', 'Gown'] as const;
