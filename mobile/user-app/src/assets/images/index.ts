/** Single registry for every bundled image (taken from the design files). */
export const images = {
  brand: {
    splashGown: require('./brand/splash-gown.jpg'),
  },
  categories: {
    blouse: require('./categories/blouse.jpg'),
    kurti: require('./categories/kurti.jpg'),
    lehenga: require('./categories/lehenga.jpg'),
    gown: require('./categories/gown.jpg'),
    sareeBlouse: require('./categories/saree-blouse.jpg'),
    anarkali: require('./categories/anarkali.jpg'),
  },
  banners: {
    fastrack: require('./banners/fastrack.jpg'),
  },
  boutiques: {
    sriVani: require('./boutiques/sri-vani.jpg'),
    sriVaniCover: require('./boutiques/sri-vani-cover.jpg'),
    rituDesigner: require('./boutiques/ritu-designer.jpg'),
    manjuFashion: require('./boutiques/manju-fashion.jpg'),
    trendyStitches: require('./boutiques/trendy-stitches.jpg'),
    elegantTrends: require('./boutiques/elegant-trends.jpg'),
  },
  designs: {
    reference1: require('./designs/reference-1.jpg'),
    reference2: require('./designs/reference-2.jpg'),
    reference3: require('./designs/reference-3.jpg'),
  },
  orders: {
    blouse: require('./orders/blouse.jpg'),
    lehengaCholi: require('./orders/lehenga-choli.jpg'),
    kurthiSet: require('./orders/kurthi-set.jpg'),
    gown: require('./orders/gown.jpg'),
  },
  fabrics: {
    pink: require('./fabrics/pink.jpg'),
    blue: require('./fabrics/blue.jpg'),
  },
  people: {
    priya: require('./people/priya.jpg'),
    tailorLakshmi: require('./people/tailor-lakshmi.jpg'),
  },
} as const;
