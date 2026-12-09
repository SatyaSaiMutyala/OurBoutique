import { images } from '../assets/images';
import { colors } from '../theme';
import type { Category } from '../types/models';

export const stitchingCategories: Category[] = [
  { id: 'blouse', name: 'Blouse', image: images.categories.blouse },
  { id: 'kurti', name: 'Kurti', image: images.categories.kurti },
  { id: 'lehenga', name: 'Lehenga', image: images.categories.lehenga },
  { id: 'gown', name: 'Gown', image: images.categories.gown },
  { id: 'saree-blouse', name: 'Saree Blouse', image: images.categories.sareeBlouse },
  { id: 'anarkali', name: 'Anarkali', image: images.categories.anarkali },
  { id: 'alteration', name: 'Alteration', icon: 'scissors' },
  { id: 'fastrack', name: 'Fastrack', icon: 'zap', tint: colors.tintLavender, iconColor: colors.violet },
];
