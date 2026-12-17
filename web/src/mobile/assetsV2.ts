/**
 * Images of the phone-width redesign (design refs: web/design/mobile-v2/*.png),
 * cut from the design so the website on a phone matches it 1:1.
 */
import logo from '../assets/images/v2/logo.png';
import heroModel from '../assets/images/v2/hero-model.jpg';
import tailorBanner from '../assets/images/v2/tailor-banner.jpg';
import promoMannequin from '../assets/images/v2/promo-mannequin.jpg';
import iconSewing from '../assets/images/v2/icon-sewing.png';
import iconDress from '../assets/images/v2/icon-dress.png';
import iconStore from '../assets/images/v2/icon-store.png';
import catBlouses from '../assets/images/v2/cat-blouses.jpg';
import catKurtis from '../assets/images/v2/cat-kurtis.jpg';
import catLehengas from '../assets/images/v2/cat-lehengas.jpg';
import catGowns from '../assets/images/v2/cat-gowns.jpg';
import catSalwar from '../assets/images/v2/cat-salwar.jpg';
import catWestern from '../assets/images/v2/cat-western.jpg';
import chipWomens from '../assets/images/v2/chip-womens.png';
import chipKurtis from '../assets/images/v2/chip-kurtis.png';
import chipSarees from '../assets/images/v2/chip-sarees.png';
import chipLehengas from '../assets/images/v2/chip-lehengas.png';
import chipBlouses from '../assets/images/v2/chip-blouses.png';
import tailor1 from '../assets/images/v2/tailor-1.jpg';
import tailor2 from '../assets/images/v2/tailor-2.jpg';
import tailor3 from '../assets/images/v2/tailor-3.jpg';

export const v2Images = {
  logo,
  heroModel,
  tailorBanner,
  promoMannequin,
  /** Purple/pink glyphs cut from the design — render with `mix-blend-mode: multiply` on tinted cards. */
  icons: { sewing: iconSewing, dress: iconDress, store: iconStore },
  chips: { womens: chipWomens, kurtis: chipKurtis, sarees: chipSarees, lehengas: chipLehengas, blouses: chipBlouses },
  categories: {
    blouses: catBlouses,
    kurtis: catKurtis,
    lehengas: catLehengas,
    gowns: catGowns,
    salwar: catSalwar,
    western: catWestern,
  },
  /** Tailors at work (Book Tailor list). */
  tailors: [tailor1, tailor2, tailor3],
} as const;
