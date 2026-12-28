import type { ImageSourcePropType } from 'react-native';
import { images } from '../assets/images';
import { assetKey } from '../contract';

const { boutiques: b, looks: l, categories: c, people: p, designs: d, orders: o } = images;

/**
 * Pictures bundled in the app, by the key the API uses for sample boutiques ("asset:cover/sri-vani").
 * Photos a boutique uploads come as full URLs.
 */
const ASSETS: Record<string, ImageSourcePropType> = {
  'cover/sri-vani': b.sriVani,
  'cover/ritu-designer-studio': b.rituDesigner,
  'cover/manju-fashion-hub': b.manjuFashion,
  'cover/trendy-stitches': b.trendyStitches,
  'cover/elegant-trends': b.elegantTrends,
  'cover/shop-inside': b.shopInside,
  'person/lakshmi': p.tailorLakshmi,
  'person/young': p.customerYoung,
  'person/elder': p.customerElder,
  'gallery/shopInside': b.shopInside,
  'gallery/ritu': b.rituDesigner,
  'gallery/manju': b.manjuFashion,
  'gallery/trendy': b.trendyStitches,
  'gallery/elegant': b.elegantTrends,
  'gallery/goldMaggamBride': l.goldMaggamBride,
  'gallery/bridePortrait': l.bridePortrait,
  'gallery/pinkChikankari': l.pinkChikankari,
  'gallery/emeraldZariBlouse': l.emeraldZariBlouse,
  'gallery/maggamSareeBlouse': l.maggamSareeBlouse,
  'gallery/redBlouse': l.redBlouse,
  'gallery/greenSilkBlouse': l.greenSilkBlouse,
  'gallery/bridalLehenga': l.bridalLehenga,
  'gallery/wineGown': l.wineGown,
  'gallery/pinkGown': l.pinkGown,
  'gallery/pinkKurti': l.pinkKurti,
  'gallery/festiveAnarkali': l.festiveAnarkali,
  'gallery/blouse': c.blouse,
  'gallery/kurti': c.kurti,
  'gallery/lehenga': c.lehenga,
  'gallery/gown': c.gown,
  'gallery/sareeBlouse': c.sareeBlouse,
  'gallery/anarkali': c.anarkali,
  'gallery/ref1': d.reference1,
  'gallery/ref2': d.reference2,
  'gallery/ref3': d.reference3,
  'gallery/orderBlouse': o.blouse,
  'gallery/orderGown': o.gown,
  'gallery/orderKurthi': o.kurthiSet,
  'gallery/orderLehenga': o.lehengaCholi,
};

/** The wide hero photos of the boutique page (only some boutiques have one). */
const COVERS: Record<string, ImageSourcePropType> = { 'cover/sri-vani': b.sriVaniCover };

/** A photo the API sent → an image source (undefined when there is none). */
export function photoSource(ref: string | null | undefined): ImageSourcePropType | undefined {
  if (!ref) return undefined;
  const key = assetKey(ref);
  return key === null ? { uri: ref } : ASSETS[key];
}

export const coverSource = (ref: string | null | undefined): ImageSourcePropType | undefined => {
  const key = assetKey(ref);
  return key ? COVERS[key] : undefined;
};
