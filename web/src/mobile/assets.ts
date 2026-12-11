import img0 from '../assets/images/app/brand/splash-gown.jpg';
import img1 from '../assets/images/app/categories/blouse.jpg';
import img2 from '../assets/images/app/categories/kurti.jpg';
import img3 from '../assets/images/app/categories/lehenga.jpg';
import img4 from '../assets/images/app/categories/gown.jpg';
import img5 from '../assets/images/app/categories/saree-blouse.jpg';
import img6 from '../assets/images/app/categories/anarkali.jpg';
import img7 from '../assets/images/app/banners/fastrack.jpg';
import img8 from '../assets/images/app/boutiques/sri-vani.jpg';
import img9 from '../assets/images/app/boutiques/sri-vani-cover.jpg';
import img10 from '../assets/images/app/boutiques/ritu-designer.jpg';
import img11 from '../assets/images/app/boutiques/manju-fashion.jpg';
import img12 from '../assets/images/app/boutiques/trendy-stitches.jpg';
import img13 from '../assets/images/app/boutiques/elegant-trends.jpg';
import img14 from '../assets/images/app/designs/reference-1.jpg';
import img15 from '../assets/images/app/designs/reference-2.jpg';
import img16 from '../assets/images/app/designs/reference-3.jpg';
import img17 from '../assets/images/app/orders/blouse.jpg';
import img18 from '../assets/images/app/orders/lehenga-choli.jpg';
import img19 from '../assets/images/app/orders/kurthi-set.jpg';
import img20 from '../assets/images/app/orders/gown.jpg';
import img21 from '../assets/images/app/fabrics/pink.jpg';
import img22 from '../assets/images/app/fabrics/blue.jpg';
import img23 from '../assets/images/app/people/priya.jpg';
import img24 from '../assets/images/app/people/tailor-lakshmi.jpg';

/** Images of the customer mobile app (same files as mobile/user-app). Single registry for every bundled image (taken from the design files). */
export const appImages = {
  brand: {
    splashGown: img0,
  },
  categories: {
    blouse: img1,
    kurti: img2,
    lehenga: img3,
    gown: img4,
    sareeBlouse: img5,
    anarkali: img6,
  },
  banners: {
    fastrack: img7,
  },
  boutiques: {
    sriVani: img8,
    sriVaniCover: img9,
    rituDesigner: img10,
    manjuFashion: img11,
    trendyStitches: img12,
    elegantTrends: img13,
  },
  designs: {
    reference1: img14,
    reference2: img15,
    reference3: img16,
  },
  orders: {
    blouse: img17,
    lehengaCholi: img18,
    kurthiSet: img19,
    gown: img20,
  },
  fabrics: {
    pink: img21,
    blue: img22,
  },
  people: {
    priya: img23,
    tailorLakshmi: img24,
  },
} as const;
