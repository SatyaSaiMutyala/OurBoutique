/** Demo photos (the same files the customer website uses). */
import bElegant from '../assets/images/boutiques/elegant-trends.jpg';
import bManju from '../assets/images/boutiques/manju-fashion-hub.jpg';
import bRitu from '../assets/images/boutiques/ritu-designer-studio.jpg';
import bInside from '../assets/images/boutiques/shop-inside.jpg';
import bSriVani from '../assets/images/boutiques/sri-vani.jpg';
import bTrendy from '../assets/images/boutiques/trendy-stitches.jpg';
import pElder from '../assets/images/people/customer-elder.jpg';
import pYoung from '../assets/images/people/customer-young.jpg';
import pLakshmi from '../assets/images/people/lakshmi-devi.jpg';
import pPriya from '../assets/images/people/priya-sharma.jpg';
import cAnarkalis from '../assets/images/categories/anarkalis.jpg';
import cBlouses from '../assets/images/categories/blouses.jpg';
import cGowns from '../assets/images/categories/gowns.jpg';
import cKurtiSets from '../assets/images/categories/kurti-sets.jpg';
import cLehengas from '../assets/images/categories/lehengas.jpg';
import cSareeBlouses from '../assets/images/categories/saree-blouses.jpg';
import catBlouses from '../assets/images/products/cat-blouses.jpg';
import catGowns from '../assets/images/products/cat-gowns.jpg';
import catKurtis from '../assets/images/products/cat-kurtis.jpg';
import catLehengas from '../assets/images/products/cat-lehengas.jpg';
import catSalwar from '../assets/images/products/cat-salwar.jpg';
import catWestern from '../assets/images/products/cat-western.jpg';
import pBlueWestern from '../assets/images/products/p-blue-western.jpg';
import pFloralKurti from '../assets/images/products/p-floral-kurti.jpg';
import pGreenSalwar from '../assets/images/products/p-green-salwar.jpg';
import pMaroonLehenga from '../assets/images/products/p-maroon-lehenga.jpg';
import pPinkKurti from '../assets/images/products/p-pink-kurti.jpg';
import pTealSalwar from '../assets/images/products/p-teal-salwar.jpg';
import lBridalLehenga from '../assets/images/looks/bridal-lehenga.jpg';
import lEmerald from '../assets/images/looks/emerald-zari-blouse.jpg';
import lFestiveAnarkali from '../assets/images/looks/festive-anarkali.jpg';
import lGoldMaggam from '../assets/images/looks/gold-maggam-bride.jpg';
import lGreenSilk from '../assets/images/looks/green-silk-blouse.jpg';
import lMaggamSaree from '../assets/images/looks/maggam-saree-blouse.jpg';
import lPinkChikankari from '../assets/images/looks/pink-chikankari.jpg';
import lWineGown from '../assets/images/looks/wine-gown.jpg';
import bnHero from '../assets/images/banners/hero-model.jpg';
import bnPromo from '../assets/images/banners/promo-mannequin.jpg';
import bnTailor from '../assets/images/banners/tailor-banner.jpg';
import bnFastrack from '../assets/images/banners/fastrack.jpg';
import type { ProductPhotoKey } from '../contract';

export const images = {
  boutiques: { elegant: bElegant, manju: bManju, ritu: bRitu, inside: bInside, sriVani: bSriVani, trendy: bTrendy },
  people: { elder: pElder, young: pYoung, lakshmi: pLakshmi, priya: pPriya },
  services: { blouse: cBlouses, kurthi: cKurtiSets, anarkali: cAnarkalis, sareeBlouse: cSareeBlouses, lehenga: cLehengas, gown: cGowns },
  shopCategories: { kurtis: catKurtis, salwar: catSalwar, lehengas: catLehengas, western: catWestern, gowns: catGowns, blouses: catBlouses },
  looks: {
    bridalLehenga: lBridalLehenga,
    emerald: lEmerald,
    festiveAnarkali: lFestiveAnarkali,
    goldMaggam: lGoldMaggam,
    greenSilk: lGreenSilk,
    maggamSaree: lMaggamSaree,
    pinkChikankari: lPinkChikankari,
    wineGown: lWineGown,
  },
  banners: { hero: bnHero, promo: bnPromo, tailor: bnTailor, fastrack: bnFastrack },
} as const;

export const PRODUCT_PHOTOS: Record<ProductPhotoKey, string> = {
  pinkKurti: pPinkKurti,
  greenSalwar: pGreenSalwar,
  maroonLehenga: pMaroonLehenga,
  blueWestern: pBlueWestern,
  floralKurti: pFloralKurti,
  tealSalwar: pTealSalwar,
  catBlouses,
  catKurtis,
  catLehengas,
  catGowns,
  catSalwar,
  catWestern,
};
