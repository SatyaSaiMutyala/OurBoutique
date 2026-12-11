import type { Boutique, BoutiqueService } from '../../../types/models';
import { appImages } from '../../assets';

/** Same photo files the app uses for each boutique (web data id → app image). */
const PHOTO: Record<string, string> = {
  'sri-vani': appImages.boutiques.sriVani,
  'ritu-designer-studio': appImages.boutiques.rituDesigner,
  'manju-fashion-hub': appImages.boutiques.manjuFashion,
  'trendy-stitches': appImages.boutiques.trendyStitches,
  'elegant-trends': appImages.boutiques.elegantTrends,
};

/** The app's wide cover photos (BoutiqueDetail hero). */
const COVER: Record<string, string> = {
  'sri-vani': appImages.boutiques.sriVaniCover,
};

/** Service photos of the app's "Boutique & services" list. */
const SERVICE_PHOTO: Record<string, string> = {
  blouse: appImages.categories.blouse,
  'kurti-set': appImages.categories.kurti,
  'saree-blouse': appImages.categories.sareeBlouse,
  lehenga: appImages.categories.lehenga,
  gown: appImages.categories.gown,
};

/** List / card photo — the app's file, or the web photo for boutiques the app does not have. */
export const boutiquePhoto = (b: Boutique) => PHOTO[b.id] ?? b.image;

/** Hero photo of the detail screen (cover ?? photo). */
export const boutiqueCover = (b: Boutique) => COVER[b.id] ?? boutiquePhoto(b);

export const servicePhoto = (s: BoutiqueService) => SERVICE_PHOTO[s.id] ?? s.image;

/** "Visit today" / "Visit tomorrow" (the app's `boutique.visit`). */
export const boutiqueVisit = (b: Boutique) => (b.homeVisitToday ? 'Visit today' : 'Visit tomorrow');
