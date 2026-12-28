import type { ImageSourcePropType } from 'react-native';
import { images } from '../assets/images';
import type { GalleryPhoto as ApiPhoto } from '../contract';
import { photoSource } from './boutiqueAssets';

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

export type PhotoKey = keyof typeof P;
/** Caption of each bundled photo. */
export const photoCaption = (key: PhotoKey) => P[key].caption;

const build = (boutiqueId: string, seeds: PhotoSeed[]): GalleryPhoto[] =>
  seeds.map((seed, i) => ({ ...seed, id: `${boutiqueId}-photo-${i + 1}` }));

/** The sample galleries by photo key (the API sends "asset:gallery/<key>" for these). */
export const SAMPLE_GALLERY_KEYS: Record<string, PhotoKey[]> = {
  'sri-vani': ['shopInside', 'goldMaggamBride', 'bridePortrait', 'pinkChikankari', 'emeraldZariBlouse', 'sareeBlouse', 'maggamSareeBlouse', 'ref1', 'redBlouse', 'orderBlouse', 'bridalLehenga', 'ref2'],
  'ritu-designer-studio': ['ritu', 'wineGown', 'pinkGown', 'pinkKurti', 'pinkChikankari', 'gown', 'orderGown', 'festiveAnarkali', 'ref3', 'bridePortrait'],
  'manju-fashion-hub': ['manju', 'bridalLehenga', 'festiveAnarkali', 'pinkKurti', 'greenSilkBlouse', 'kurti', 'orderKurthi', 'anarkali', 'redBlouse', 'orderLehenga', 'pinkChikankari'],
  'trendy-stitches': ['trendy', 'festiveAnarkali', 'greenSilkBlouse', 'redBlouse', 'pinkKurti', 'blouse', 'ref2', 'pinkChikankari', 'maggamSareeBlouse'],
  'elegant-trends': ['elegant', 'bridalLehenga', 'wineGown', 'goldMaggamBride', 'bridePortrait', 'lehenga', 'orderLehenga', 'pinkGown', 'ref1', 'festiveAnarkali', 'gown'],
  'lakshmi-tailors': ['shopInside', 'maggamSareeBlouse', 'redBlouse', 'emeraldZariBlouse', 'greenSilkBlouse', 'sareeBlouse', 'orderBlouse', 'blouse', 'ref3', 'pinkKurti'],
};

/** Gallery photos per boutique id (ids match `src/data/boutiques.ts`). */
export const boutiqueGallery: Record<string, GalleryPhoto[]> = Object.fromEntries(
  Object.entries(SAMPLE_GALLERY_KEYS).map(([id, keys]) => [id, build(id, keys.map(k => P[k]))]),
);

/** Galleries from the API (GET /boutiques/:id), by boutique id. */
const liveGalleries = new Map<string, GalleryPhoto[]>();

export function setLiveGallery(boutiqueId: string, photos: ApiPhoto[]) {
  liveGalleries.set(
    boutiqueId,
    photos.flatMap(p => {
      const source = photoSource(p.url);
      return source ? [{ id: p.id, source, caption: p.caption }] : [];
    }),
  );
}

/** Photos for a boutique: the API's once its page has loaded, the sample before that. */
export const getBoutiqueGallery = (boutiqueId: string): GalleryPhoto[] =>
  liveGalleries.get(boutiqueId) ?? boutiqueGallery[boutiqueId] ?? [];
