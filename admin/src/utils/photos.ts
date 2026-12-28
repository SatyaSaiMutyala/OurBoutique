import bridePortrait from '../assets/images/looks/bride-portrait.jpg';
import pinkGown from '../assets/images/looks/pink-gown.jpg';
import pinkKurti from '../assets/images/looks/pink-kurti.jpg';
import redBlouse from '../assets/images/looks/red-blouse.jpg';
import { assetKey } from '../contract';
import { images, PRODUCT_PHOTOS } from '../data/images';

const { boutiques: b, people: p, looks: l, services: s, shopCategories: c, banners: bn } = images;

/**
 * Pictures bundled in the apps, by the key the API uses ("asset:cover/sri-vani"). Sample boutiques
 * use these; photos a boutique uploads come as full URLs.
 */
const ASSETS: Record<string, string> = {
  'cover/sri-vani': b.sriVani,
  'cover/ritu-designer-studio': b.ritu,
  'cover/manju-fashion-hub': b.manju,
  'cover/trendy-stitches': b.trendy,
  'cover/elegant-trends': b.elegant,
  'cover/shop-inside': b.inside,
  'person/lakshmi': p.lakshmi,
  'person/young': p.young,
  'person/elder': p.elder,
  'gallery/shopInside': b.inside,
  'gallery/ritu': b.ritu,
  'gallery/manju': b.manju,
  'gallery/trendy': b.trendy,
  'gallery/elegant': b.elegant,
  'gallery/goldMaggamBride': l.goldMaggam,
  'gallery/bridePortrait': bridePortrait,
  'gallery/pinkChikankari': l.pinkChikankari,
  'gallery/emeraldZariBlouse': l.emerald,
  'gallery/maggamSareeBlouse': l.maggamSaree,
  'gallery/redBlouse': redBlouse,
  'gallery/greenSilkBlouse': l.greenSilk,
  'gallery/bridalLehenga': l.bridalLehenga,
  'gallery/wineGown': l.wineGown,
  'gallery/pinkGown': pinkGown,
  'gallery/pinkKurti': pinkKurti,
  'gallery/festiveAnarkali': l.festiveAnarkali,
  'gallery/blouse': s.blouse,
  'gallery/kurti': s.kurthi,
  'gallery/lehenga': s.lehenga,
  'gallery/gown': s.gown,
  'gallery/sareeBlouse': s.sareeBlouse,
  'gallery/anarkali': s.anarkali,
  'gallery/ref1': l.goldMaggam,
  'gallery/ref2': l.emerald,
  'gallery/ref3': l.maggamSaree,
  'gallery/orderBlouse': s.blouse,
  'gallery/orderGown': s.gown,
  'gallery/orderKurthi': s.kurthi,
  'gallery/orderLehenga': s.lehenga,
  // App content: home banners, shop categories, looks (Phase 9)
  'banner/hero': bn.hero,
  'banner/shop': bn.promo,
  'banner/fastrack': bn.fastrack,
  'banner/partner': bn.tailor,
  'category/kurtis': c.kurtis,
  'category/salwar-suits': c.salwar,
  'category/lehengas': c.lehengas,
  'category/western-dresses': c.western,
  'category/gowns': c.gowns,
  'look/pink-chikankari': l.pinkChikankari,
  'look/green-silk-blouse': l.greenSilk,
  'look/gold-maggam-blouse': l.goldMaggam,
  'look/emerald-zari-blouse': l.emerald,
  'look/bridal-lehenga': l.bridalLehenga,
  'look/festive-anarkali': l.festiveAnarkali,
  'look/maggam-saree-blouse': l.maggamSaree,
  'look/wine-gown': l.wineGown,
  // Sample dresses ("asset:product/pinkKurti")
  ...Object.fromEntries(Object.entries(PRODUCT_PHOTOS).map(([k, v]) => [`product/${k}`, v])),
};

/** A photo the API sent → something an <img> can show (undefined: show initials instead). */
export function photoSrc(ref: string | null | undefined): string | undefined {
  if (!ref) return undefined;
  const key = assetKey(ref);
  return key === null ? ref : ASSETS[key];
}
