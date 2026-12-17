import { images } from '../assets/images';
import { colors } from '../theme';
import type { Category } from '../types/models';

export const stitchingCategories: Category[] = [
  { id: 'blouse', name: 'Blouse', image: images.categories.blouse, serviceId: 'blouse' },
  { id: 'kurti', name: 'Kurti', image: images.categories.kurti, serviceId: 'kurthi-set' },
  { id: 'lehenga', name: 'Lehenga', image: images.categories.lehenga, serviceId: 'lehenga-choli' },
  { id: 'gown', name: 'Gown', image: images.categories.gown, serviceId: 'gown' },
  { id: 'saree-blouse', name: 'Saree Blouse', image: images.categories.sareeBlouse, serviceId: 'saree-blouse' },
  { id: 'anarkali', name: 'Anarkali', image: images.categories.anarkali },
  { id: 'alteration', name: 'Alteration', icon: 'scissors' },
  { id: 'fastrack', name: 'Fastrack', icon: 'zap', tint: colors.tintLavender, iconColor: colors.violet },
];
