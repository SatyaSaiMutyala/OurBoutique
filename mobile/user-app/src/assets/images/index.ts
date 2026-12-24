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
    shopInside: require('./boutiques/shop-inside.jpg'),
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
  looks: {
    bridalLehenga: require('./looks/bridal-lehenga.jpg'),
    bridePortrait: require('./looks/bride-portrait.jpg'),
    emeraldZariBlouse: require('./looks/emerald-zari-blouse.jpg'),
    festiveAnarkali: require('./looks/festive-anarkali.jpg'),
    goldMaggamBride: require('./looks/gold-maggam-bride.jpg'),
    greenSilkBlouse: require('./looks/green-silk-blouse.jpg'),
    maggamSareeBlouse: require('./looks/maggam-saree-blouse.jpg'),
    pinkChikankari: require('./looks/pink-chikankari.jpg'),
    pinkGown: require('./looks/pink-gown.jpg'),
    pinkKurti: require('./looks/pink-kurti.jpg'),
    redBlouse: require('./looks/red-blouse.jpg'),
    wineGown: require('./looks/wine-gown.jpg'),
  },
  people: {
    customerYoung: require('./people/customer-young.jpg'),
    customerElder: require('./people/customer-elder.jpg'),
    priya: require('./people/priya.jpg'),
    tailorLakshmi: require('./people/tailor-lakshmi.jpg'),
  },
  /** Artwork of the redesign (same as the website; fades are baked into the PNGs). */
  v2: {
    logo: require('./v2/logo.png'),
    icons: { sewing: require('./v2/icon-sewing.png'), dress: require('./v2/icon-dress.png'), store: require('./v2/icon-store.png') },
    chips: { womens: require('./v2/chip-womens.png'), kurtis: require('./v2/chip-kurtis.png'), sarees: require('./v2/chip-sarees.png'), lehengas: require('./v2/chip-lehengas.png'), blouses: require('./v2/chip-blouses.png') },
    categories: { blouses: require('./v2/cat-blouses.jpg'), kurtis: require('./v2/cat-kurtis.jpg'), lehengas: require('./v2/cat-lehengas.jpg'), gowns: require('./v2/cat-gowns.jpg'), salwar: require('./v2/cat-salwar.jpg'), western: require('./v2/cat-western.jpg') },
    products: { pinkKurti: require('./v2/p-pink-kurti.jpg'), greenSalwar: require('./v2/p-green-salwar.jpg'), maroonLehenga: require('./v2/p-maroon-lehenga.jpg'), blueWestern: require('./v2/p-blue-western.jpg'), floralKurti: require('./v2/p-floral-kurti.jpg'), tealSalwar: require('./v2/p-teal-salwar.jpg') },
    tailors: [require('./v2/tailor-1.jpg'), require('./v2/tailor-2.jpg'), require('./v2/tailor-3.jpg')],
    heroModel: require('./v2/hero-model.png'),
    promoMannequin: require('./v2/promo-mannequin.png'),
    tailorBanner: require('./v2/tailor-banner.png'),
    loginModel: require('./v2/login-model.png'),
  },
} as const;
