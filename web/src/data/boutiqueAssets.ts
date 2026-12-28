import { images } from '../assets/images';
import appOrderBlouse from '../assets/images/app/orders/blouse.jpg';
import appOrderGown from '../assets/images/app/orders/gown.jpg';
import appOrderKurthi from '../assets/images/app/orders/kurthi-set.jpg';
import appOrderLehenga from '../assets/images/app/orders/lehenga-choli.jpg';
import appReference1 from '../assets/images/app/designs/reference-1.jpg';
import appReference2 from '../assets/images/app/designs/reference-2.jpg';
import appReference3 from '../assets/images/app/designs/reference-3.jpg';
import { assetKey } from '../contract';

const { boutiques: b, looks: l, categories: c, people: p } = images;

/**
 * Pictures bundled in the website, by the key the API uses for sample boutiques ("asset:cover/sri-vani").
 * Photos a boutique uploads come as full URLs and are used as they are.
 */
const ASSETS: Record<string, string> = {
  'cover/sri-vani': b.sriVani,
  'cover/ritu-designer-studio': b.rituDesignerStudio,
  'cover/manju-fashion-hub': b.manjuFashionHub,
  'cover/trendy-stitches': b.trendyStitches,
  'cover/elegant-trends': b.elegantTrends,
  'cover/shop-inside': b.shopInside,
  'person/lakshmi': p.lakshmiDevi,
  'person/young': p.customerYoung,
  'person/elder': p.customerElder,
  'gallery/shopInside': b.shopInside,
  'gallery/ritu': b.rituDesignerStudio,
  'gallery/manju': b.manjuFashionHub,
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
  'gallery/blouse': c.blouses,
  'gallery/kurti': c.kurtiSets,
  'gallery/lehenga': c.lehengas,
  'gallery/gown': c.gowns,
  'gallery/sareeBlouse': c.sareeBlouses,
  'gallery/anarkali': c.anarkalis,
  'gallery/ref1': appReference1,
  'gallery/ref2': appReference2,
  'gallery/ref3': appReference3,
  'gallery/orderBlouse': appOrderBlouse,
  'gallery/orderGown': appOrderGown,
  'gallery/orderKurthi': appOrderKurthi,
  'gallery/orderLehenga': appOrderLehenga,
  // The admin's looks (App content); shop categories use the Shop's own pictures (data/shop.ts).
  'look/pink-chikankari': l.pinkChikankari,
  'look/green-silk-blouse': l.greenSilkBlouse,
  'look/gold-maggam-blouse': l.goldMaggamBride,
  'look/emerald-zari-blouse': l.emeraldZariBlouse,
  'look/bridal-lehenga': l.bridalLehenga,
  'look/festive-anarkali': l.festiveAnarkali,
  'look/maggam-saree-blouse': l.maggamSareeBlouse,
  'look/wine-gown': l.wineGown,
};

/** A photo the API sent → an image URL (undefined when there is none). */
export function photoUrl(ref: string | null | undefined): string | undefined {
  if (!ref) return undefined;
  const key = assetKey(ref);
  return key === null ? ref : ASSETS[key];
}

/** A bundled picture → the "asset:<key>" the API stores for it (null for anything else, e.g. her own upload). */
export function assetRefOf(url: string | null | undefined): string | null {
  if (!url) return null;
  const key = Object.keys(ASSETS).find(k => ASSETS[k] === url);
  return key ? `asset:${key}` : null;
}
