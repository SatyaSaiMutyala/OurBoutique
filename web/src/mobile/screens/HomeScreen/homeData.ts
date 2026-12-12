import type { IconName } from '../../../components/common';
import { paths } from '../../../constants/routes';
import { appImages } from '../../assets';
import { app } from '../../theme';

/** App colour `violet` (Fastrack). */
export const VIOLET = '#5B45B0';

export type HomeCategory = {
  id: string;
  name: string;
  to: string;
  image?: string;
  icon?: IconName;
  tint?: string;
  iconColor?: string;
};

/**
 * "Book stitching" tiles — the app's `stitchingCategories` (names + photos), linked to the web
 * Boutiques filters (`style` = web category id).
 */
export const STITCHING_CATEGORIES: HomeCategory[] = [
  { id: 'blouse', name: 'Blouse', image: appImages.categories.blouse, to: paths.boutiquesFor('blouse') },
  { id: 'kurti', name: 'Kurti', image: appImages.categories.kurti, to: paths.boutiquesFor('kurti-set') },
  { id: 'lehenga', name: 'Lehenga', image: appImages.categories.lehenga, to: paths.boutiquesFor('lehenga') },
  { id: 'gown', name: 'Gown', image: appImages.categories.gown, to: paths.boutiquesFor('gown') },
  { id: 'saree-blouse', name: 'Saree Blouse', image: appImages.categories.sareeBlouse, to: paths.boutiquesFor('saree-blouse') },
  { id: 'anarkali', name: 'Anarkali', image: appImages.categories.anarkali, to: paths.boutiquesFor('anarkali') },
  { id: 'alteration', name: 'Alteration', icon: 'scissors', to: `${paths.boutiques}?q=${encodeURIComponent('Alterations')}` },
  {
    id: 'fastrack',
    name: 'Fastrack',
    icon: 'zap',
    tint: app.colors.tintLavender,
    iconColor: VIOLET,
    to: `${paths.boutiques}?fastrack=1`,
  },
];

export type HomeQuickAction = { id: string; label: string; icon: IconName; to: string; badge?: number };

/** "Quick actions" — Home visit / Upload design start the booking flow; My measurements and Rewards open the account. */
export const QUICK_ACTIONS: HomeQuickAction[] = [
  { id: 'home-visit', label: 'Home\nvisit', icon: 'home', to: paths.book },
  { id: 'upload-design', label: 'Upload\ndesign', icon: 'image', to: paths.book },
  { id: 'measurements', label: 'My\nmeasurements', icon: 'ruler', to: paths.account('measurements') },
  { id: 'rewards', label: 'Rewards', icon: 'gift', badge: 3, to: paths.account('rewards') },
];
