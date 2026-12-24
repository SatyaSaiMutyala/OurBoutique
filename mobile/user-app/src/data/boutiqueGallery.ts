import type { ImageSourcePropType } from 'react-native';
import { images } from '../assets/images';

/** One photo in a boutique's gallery (explore-style grid on the boutique detail screen). */
export type GalleryPhoto = {
  id: string;
  source: ImageSourcePropType;
  /** Short description — used for accessibility labels and the viewer. */
  caption: string;
};

type PhotoSeed = Omit<GalleryPhoto, 'id'>;

/** Photos with their captions (same set as the website). */
const P = {
  shopInside: { source: images.boutiques.shopInside, caption: 'Inside the boutique' },
  ritu: { source: images.boutiques.rituDesigner, caption: 'Designer studio' },
  manju: { source: images.boutiques.manjuFashion, caption: 'Bridal collection' },
  trendy: { source: images.boutiques.trendyStitches, caption: 'Everyday wear rack' },
  elegant: { source: images.boutiques.elegantTrends, caption: 'Gowns on display' },
  goldMaggamBride: { source: images.looks.goldMaggamBride, caption: 'Gold maggam bridal blouse' },
  bridePortrait: { source: images.looks.bridePortrait, caption: 'Bridal look' },
  pinkChikankari: { source: images.looks.pinkChikankari, caption: 'Pink chikankari kurti' },
  emeraldZariBlouse: { source: images.looks.emeraldZariBlouse, caption: 'Emerald zari blouse' },
  maggamSareeBlouse: { source: images.looks.maggamSareeBlouse, caption: 'Maggam saree blouse' },
  redBlouse: { source: images.looks.redBlouse, caption: 'Red designer blouse' },
  greenSilkBlouse: { source: images.looks.greenSilkBlouse, caption: 'Green silk blouse' },
  bridalLehenga: { source: images.looks.bridalLehenga, caption: 'Bridal lehenga' },
  wineGown: { source: images.looks.wineGown, caption: 'Wine gown' },
  pinkGown: { source: images.looks.pinkGown, caption: 'Pink gown' },
  pinkKurti: { source: images.looks.pinkKurti, caption: 'Pink kurti' },
  festiveAnarkali: { source: images.looks.festiveAnarkali, caption: 'Festive anarkali' },
  blouse: { source: images.categories.blouse, caption: 'Designer blouse' },
  kurti: { source: images.categories.kurti, caption: 'Kurti stitching' },
  lehenga: { source: images.categories.lehenga, caption: 'Lehenga' },
  gown: { source: images.categories.gown, caption: 'Party gown' },
  sareeBlouse: { source: images.categories.sareeBlouse, caption: 'Saree blouse' },
  anarkali: { source: images.categories.anarkali, caption: 'Anarkali suit' },
  ref1: { source: images.designs.reference1, caption: 'Neckline detail' },
  ref2: { source: images.designs.reference2, caption: 'Sleeve detail' },
  ref3: { source: images.designs.reference3, caption: 'Back design' },
  orderBlouse: { source: images.orders.blouse, caption: 'Delivered blouse' },
  orderGown: { source: images.orders.gown, caption: 'Delivered gown' },
  orderKurthi: { source: images.orders.kurthiSet, caption: 'Kurthi set' },
  orderLehenga: { source: images.orders.lehengaCholi, caption: 'Lehenga choli' },
} satisfies Record<string, PhotoSeed>;

const build = (boutiqueId: string, seeds: PhotoSeed[]): GalleryPhoto[] =>
  seeds.map((seed, i) => ({ ...seed, id: `${boutiqueId}-photo-${i + 1}` }));

/** Gallery photos per boutique id (ids match `src/data/boutiques.ts`). */
export const boutiqueGallery: Record<string, GalleryPhoto[]> = {
  'sri-vani': build('sri-vani', [P.shopInside, P.goldMaggamBride, P.bridePortrait, P.pinkChikankari, P.emeraldZariBlouse, P.sareeBlouse, P.maggamSareeBlouse, P.ref1, P.redBlouse, P.orderBlouse, P.bridalLehenga, P.ref2]),
  'ritu-designer-studio': build('ritu-designer-studio', [P.ritu, P.wineGown, P.pinkGown, P.pinkKurti, P.pinkChikankari, P.gown, P.orderGown, P.festiveAnarkali, P.ref3, P.bridePortrait]),
  'manju-fashion-hub': build('manju-fashion-hub', [P.manju, P.bridalLehenga, P.festiveAnarkali, P.pinkKurti, P.greenSilkBlouse, P.kurti, P.orderKurthi, P.anarkali, P.redBlouse, P.orderLehenga, P.pinkChikankari]),
  'trendy-stitches': build('trendy-stitches', [P.trendy, P.festiveAnarkali, P.greenSilkBlouse, P.redBlouse, P.pinkKurti, P.blouse, P.ref2, P.pinkChikankari, P.maggamSareeBlouse]),
  'elegant-trends': build('elegant-trends', [P.elegant, P.bridalLehenga, P.wineGown, P.goldMaggamBride, P.bridePortrait, P.lehenga, P.orderLehenga, P.pinkGown, P.ref1, P.festiveAnarkali, P.gown]),
  'lakshmi-tailors': build('lakshmi-tailors', [P.shopInside, P.maggamSareeBlouse, P.redBlouse, P.emeraldZariBlouse, P.greenSilkBlouse, P.sareeBlouse, P.orderBlouse, P.blouse, P.ref3, P.pinkKurti]),
};

/** Photos for a boutique; unknown ids fall back to a generic set of the bundled designs. */
export const getBoutiqueGallery = (boutiqueId: string): GalleryPhoto[] =>
  boutiqueGallery[boutiqueId] ?? build(boutiqueId, [P.blouse, P.lehenga, P.gown, P.kurti, P.ref1, P.anarkali, P.ref2, P.sareeBlouse, P.ref3]);
