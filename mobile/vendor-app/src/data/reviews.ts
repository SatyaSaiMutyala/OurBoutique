import type { ImageSourcePropType } from 'react-native';
import { images } from '../assets/images';

/** A customer review of the boutique (dummy, newest first). Delivered orders add theirs at runtime. */
export type BoutiqueReview = {
  id: string;
  name: string;
  avatar: ImageSourcePropType;
  rating: number;
  date: string;
  item: string;
  text: string;
  tags: string[];
};

export const seedReviews: BoutiqueReview[] = [
  {
    id: 'r-mb1014',
    name: 'Anitha R',
    avatar: images.people.kamalaRao,
    rating: 4.5,
    date: 'Fri, 28 Nov',
    item: 'Kurthi Set',
    text: 'Fitting was spot on and delivered a day early.',
    tags: ['Perfect fit', 'On time'],
  },
  {
    id: 'r-mb1008',
    name: 'Divya K',
    avatar: images.people.priyaSharma,
    rating: 5,
    date: 'Tue, 25 Nov',
    item: 'Blouse × 2',
    text: 'Lakshmi garu understood exactly what I wanted. Lovely finishing!',
    tags: ['Neat finishing', 'Friendly'],
  },
  {
    id: 'r-mb0997',
    name: 'Kamala Rao',
    avatar: images.people.kamalaRao,
    rating: 4,
    date: 'Sat, 22 Nov',
    item: 'Saree Blouse',
    text: 'Good work, sleeves needed a small alteration which was done quickly.',
    tags: ['Quick alteration'],
  },
];
