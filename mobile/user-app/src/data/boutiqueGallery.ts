import type { ImageSourcePropType } from 'react-native';
import { images } from '../assets/images';

/** One photo in a boutique's gallery (explore-style grid on the boutique detail screen). */
export type GalleryPhoto = {
  id: string;
  source: ImageSourcePropType;
  /** Short description — used for accessibility labels and the viewer. */
  caption: string;
  /** Marks a photo that is a still from one of the boutique's reels (small video badge on the tile). */
  reel?: boolean;
};

type PhotoSeed = Omit<GalleryPhoto, 'id'>;

/** Reusable seeds built from the bundled images. */
const P = {
  sriVaniStore: {
    source: images.boutiques.sriVani,
    caption: 'Inside the boutique',
  },
  sriVaniCover: {
    source: images.boutiques.sriVaniCover,
    caption: 'Boutique display',
  },
  ritu: { source: images.boutiques.rituDesigner, caption: 'Designer studio' },
  manju: {
    source: images.boutiques.manjuFashion,
    caption: 'Bridal collection',
  },
  trendy: {
    source: images.boutiques.trendyStitches,
    caption: 'Everyday wear rack',
  },
  elegant: {
    source: images.boutiques.elegantTrends,
    caption: 'Gowns on display',
  },
  blouse: { source: images.categories.blouse, caption: 'Designer blouse' },
  kurti: { source: images.categories.kurti, caption: 'Kurti stitching' },
  lehenga: { source: images.categories.lehenga, caption: 'Lehenga' },
  gown: { source: images.categories.gown, caption: 'Party gown' },
  sareeBlouse: {
    source: images.categories.sareeBlouse,
    caption: 'Saree blouse',
  },
  anarkali: { source: images.categories.anarkali, caption: 'Anarkali suit' },
  ref1: { source: images.designs.reference1, caption: 'Neckline detail' },
  ref2: { source: images.designs.reference2, caption: 'Sleeve detail' },
  ref3: { source: images.designs.reference3, caption: 'Back design' },
  orderBlouse: { source: images.orders.blouse, caption: 'Delivered blouse' },
  orderGown: { source: images.orders.gown, caption: 'Delivered gown' },
  orderKurthi: { source: images.orders.kurthiSet, caption: 'Kurthi set' },
  orderLehenga: {
    source: images.orders.lehengaCholi,
    caption: 'Lehenga choli',
  },
  fabricPink: { source: images.fabrics.pink, caption: 'Pink silk fabric' },
  fabricBlue: { source: images.fabrics.blue, caption: 'Blue silk fabric' },
  tailor: { source: images.people.tailorLakshmi, caption: 'Our master tailor' },
  customer: { source: images.people.priya, caption: 'Happy customer' },
} satisfies Record<string, PhotoSeed>;

const reel = (seed: PhotoSeed): PhotoSeed => ({ ...seed, reel: true });

const build = (boutiqueId: string, seeds: PhotoSeed[]): GalleryPhoto[] =>
  seeds.map((seed, i) => ({ ...seed, id: `${boutiqueId}-photo-${i + 1}` }));

/** Gallery photos per boutique id (ids match `src/data/boutiques.ts`). */
export const boutiqueGallery: Record<string, GalleryPhoto[]> = {
  'sri-vani': build('sri-vani', [
    P.sriVaniCover,
    reel(P.blouse),
    P.ref1,
    P.orderBlouse,
    P.sareeBlouse,
    reel(P.tailor),
    P.ref2,
    P.fabricPink,
    P.orderLehenga,
    reel(P.ref3),
    P.sriVaniStore,
    P.customer,
  ]),
  'ritu-designer-studio': build('ritu-designer-studio', [
    P.ritu,
    reel(P.anarkali),
    P.orderGown,
    P.ref2,
    P.gown,
    P.fabricBlue,
    reel(P.orderKurthi),
    P.ref1,
    P.lehenga,
    P.customer,
  ]),
  'manju-fashion-hub': build('manju-fashion-hub', [
    P.manju,
    reel(P.lehenga),
    P.orderLehenga,
    P.ref3,
    P.sareeBlouse,
    reel(P.fabricPink),
    P.orderBlouse,
    P.anarkali,
    P.tailor,
    P.ref1,
    P.customer,
  ]),
  'trendy-stitches': build('trendy-stitches', [
    P.trendy,
    reel(P.kurti),
    P.orderKurthi,
    P.blouse,
    P.fabricBlue,
    P.ref2,
    reel(P.orderBlouse),
    P.gown,
    P.customer,
  ]),
  'elegant-trends': build('elegant-trends', [
    P.elegant,
    reel(P.gown),
    P.orderGown,
    P.lehenga,
    P.ref3,
    reel(P.anarkali),
    P.fabricPink,
    P.orderLehenga,
    P.ref1,
    P.tailor,
  ]),
};

/** Photos for a boutique; unknown ids fall back to a generic set of the bundled designs. */
export const getBoutiqueGallery = (boutiqueId: string): GalleryPhoto[] =>
  boutiqueGallery[boutiqueId] ??
  build(boutiqueId, [P.blouse, reel(P.lehenga), P.gown, P.kurti, P.ref1, P.anarkali, reel(P.ref2), P.sareeBlouse, P.ref3]);
