/**
 * Image registry — the same images as the partner-app design ("(1).html").
 * Always import images from here, never with inline require() in screens.
 */
export const images = {
  brand: {
    partnerHero: require('./brand/partner-hero.jpg'),
  },
  people: {
    lakshmiDevi: require('./people/lakshmi-devi.jpg'),
    priyaSharma: require('./people/priya-sharma.jpg'),
    snehaReddy: require('./people/sneha-reddy.jpg'),
    kamalaRao: require('./people/kamala-rao.jpg'),
  },
  shop: {
    front: require('./shop/shop-front.jpg'),
    inside: require('./shop/shop-inside.jpg'),
  },
  designs: {
    reference1: require('./designs/reference-1.jpg'),
  },
  fabrics: {
    pink: require('./fabrics/pink.jpg'),
    blue: require('./fabrics/blue.jpg'),
  },
  /** Ready-made dresses — same photos the customers see in "Shop Now". */
  products: {
    pinkKurti: require('./products/p-pink-kurti.jpg'),
    catKurtis: require('./products/cat-kurtis.jpg'),
    catBlouses: require('./products/cat-blouses.jpg'),
  },
  progress: {
    blouse1: require('./progress/blouse-1.jpg'),
    blouse2: require('./progress/blouse-2.jpg'),
  },
} as const;
