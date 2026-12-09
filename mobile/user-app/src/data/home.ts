import { images } from '../assets/images';
import type { PromoSlide } from '../components/home';
import type { IconName } from '../components/common';

export const promoSlides: PromoSlide[] = [
  {
    id: 'fastrack',
    title: 'Fastrack Stitching',
    subtitle: 'Perfect fit in 24 working hours',
    ctaLabel: 'Book for +₹300',
    image: images.banners.fastrack,
  },
];

export type QuickAction = {
  id: 'home-visit' | 'upload-design' | 'measurements' | 'rewards';
  label: string;
  icon: IconName;
  badge?: number;
};

export const quickActions: QuickAction[] = [
  { id: 'home-visit', label: 'Home\nvisit', icon: 'home' },
  { id: 'upload-design', label: 'Upload\ndesign', icon: 'image' },
  { id: 'measurements', label: 'My\nmeasurements', icon: 'ruler' },
  { id: 'rewards', label: 'Rewards', icon: 'gift', badge: 3 },
];
