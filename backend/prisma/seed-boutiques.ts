/**
 * Sample boutiques — the same six the apps show, then two sign-ups waiting for approval
 * (admin/src/data/people.ts, web/src/data/boutiques.ts, mobile/user-app/src/data/*).
 * Photos are pictures bundled in the apps ("asset:<key>"); uploads replace them later.
 */
import type { DepositMethod, DepositStatus } from '../src/generated/prisma/enums.js';
import { RATE_CARDS } from '../src/contract/index.js';

export type BoutiqueSeed = {
  id: string;
  code: string;
  /** The owner's partner-app number (partner_accounts). */
  phone: string;
  name: string;
  ownerName: string;
  email?: string;
  tagline: string;
  address: string;
  area: string;
  pincode: string;
  since: number;
  /** km from the city centre (Jubilee Hills): the sample distances the apps show. */
  km: number;
  tags: string[];
  image: string;
  ownerAvatar?: string;
  fastrack: boolean;
  sameDayVisit: boolean;
  online: boolean;
  days: [number, number];
  offer?: string;
  rating: number;
  reviewsCount: number;
  ordersDone: number;
  onTimePct?: number;
  dressCommissionPct?: number;
  joined: string;
  approved: boolean;
  deposit?: { status: DepositStatus; method?: DepositMethod; paidOn?: string };
  gallery: [key: string, caption: string][];
};

/** Gallery pictures and their captions (mobile/user-app/src/data/boutiqueGallery.ts). */
const G = {
  shopInside: ['gallery/shopInside', 'Inside the boutique'],
  ritu: ['gallery/ritu', 'Designer studio'],
  manju: ['gallery/manju', 'Bridal collection'],
  trendy: ['gallery/trendy', 'Everyday wear rack'],
  elegant: ['gallery/elegant', 'Gowns on display'],
  goldMaggamBride: ['gallery/goldMaggamBride', 'Gold maggam bridal blouse'],
  bridePortrait: ['gallery/bridePortrait', 'Bridal look'],
  pinkChikankari: ['gallery/pinkChikankari', 'Pink chikankari kurti'],
  emeraldZariBlouse: ['gallery/emeraldZariBlouse', 'Emerald zari blouse'],
  maggamSareeBlouse: ['gallery/maggamSareeBlouse', 'Maggam saree blouse'],
  redBlouse: ['gallery/redBlouse', 'Red designer blouse'],
  greenSilkBlouse: ['gallery/greenSilkBlouse', 'Green silk blouse'],
  bridalLehenga: ['gallery/bridalLehenga', 'Bridal lehenga'],
  wineGown: ['gallery/wineGown', 'Wine gown'],
  pinkGown: ['gallery/pinkGown', 'Pink gown'],
  pinkKurti: ['gallery/pinkKurti', 'Pink kurti'],
  festiveAnarkali: ['gallery/festiveAnarkali', 'Festive anarkali'],
  blouse: ['gallery/blouse', 'Designer blouse'],
  kurti: ['gallery/kurti', 'Kurti stitching'],
  lehenga: ['gallery/lehenga', 'Lehenga'],
  gown: ['gallery/gown', 'Party gown'],
  sareeBlouse: ['gallery/sareeBlouse', 'Saree blouse'],
  anarkali: ['gallery/anarkali', 'Anarkali suit'],
  ref1: ['gallery/ref1', 'Neckline detail'],
  ref2: ['gallery/ref2', 'Sleeve detail'],
  ref3: ['gallery/ref3', 'Back design'],
  orderBlouse: ['gallery/orderBlouse', 'Delivered blouse'],
  orderGown: ['gallery/orderGown', 'Delivered gown'],
  orderKurthi: ['gallery/orderKurthi', 'Kurthi set'],
  orderLehenga: ['gallery/orderLehenga', 'Lehenga choli'],
} satisfies Record<string, [string, string]>;

export const BOUTIQUE_SEEDS: BoutiqueSeed[] = [
  {
    id: 'sri-vani', code: 'TLR2456', phone: '9848012345', name: 'Sri Vani Boutique', ownerName: 'Lakshmi Devi', email: 'srivani.boutique@example.com',
    tagline: 'Blouse specialist', address: 'Road No. 10, Jubilee Hills', area: 'Jubilee Hills', pincode: '500033', since: 2014, km: 1.2,
    tags: ['Maggam', 'Bridal'], image: 'asset:cover/sri-vani', ownerAvatar: 'asset:person/lakshmi', fastrack: true, sameDayVisit: true, online: true,
    days: [3, 4], offer: '₹100 off', rating: 4.8, reviewsCount: 3200, ordersDone: 1240, onTimePct: 98, joined: '2025-06-02T10:00:00+05:30', approved: true,
    deposit: { status: 'paid', method: 'bank', paidOn: '2025-06-28T11:00:00+05:30' },
    gallery: [G.shopInside, G.goldMaggamBride, G.bridePortrait, G.pinkChikankari, G.emeraldZariBlouse, G.sareeBlouse, G.maggamSareeBlouse, G.ref1, G.redBlouse, G.orderBlouse, G.bridalLehenga, G.ref2],
  },
  {
    id: 'ritu-designer-studio', code: 'TLR2471', phone: '9848055544', name: 'Ritu Designer Studio', ownerName: 'Ritu Sharma',
    tagline: 'Designer wear', address: 'Road No. 45, Jubilee Hills', area: 'Jubilee Hills', pincode: '500033', since: 2016, km: 1.8,
    tags: ['Designer', 'Gowns'], image: 'asset:cover/ritu-designer-studio', ownerAvatar: 'asset:person/young', fastrack: false, sameDayVisit: true, online: true,
    days: [4, 5], rating: 4.7, reviewsCount: 1800, ordersDone: 860, onTimePct: 96, joined: '2025-06-20T10:00:00+05:30', approved: true,
    deposit: { status: 'paid', method: 'upi', paidOn: '2025-07-15T16:30:00+05:30' },
    gallery: [G.ritu, G.wineGown, G.pinkGown, G.pinkKurti, G.pinkChikankari, G.gown, G.orderGown, G.festiveAnarkali, G.ref3, G.bridePortrait],
  },
  {
    id: 'manju-fashion-hub', code: 'TLR2488', phone: '9849011122', name: 'Manju Fashion Hub', ownerName: 'Manju Rani',
    tagline: 'Bridal & festive', address: 'Road No. 2, Banjara Hills', area: 'Banjara Hills', pincode: '500034', since: 2012, km: 2.1,
    tags: ['Kurtis', 'Alterations'], image: 'asset:cover/manju-fashion-hub', ownerAvatar: 'asset:person/elder', fastrack: true, sameDayVisit: false, online: true,
    days: [3, 4], offer: '10% off', rating: 4.6, reviewsCount: 1200, ordersDone: 1020, onTimePct: 95, joined: '2025-07-04T10:00:00+05:30', approved: true,
    deposit: { status: 'paid', method: 'cash', paidOn: '2025-08-02T12:15:00+05:30' },
    gallery: [G.manju, G.bridalLehenga, G.festiveAnarkali, G.pinkKurti, G.greenSilkBlouse, G.kurti, G.orderKurthi, G.anarkali, G.redBlouse, G.orderLehenga, G.pinkChikankari],
  },
  {
    id: 'trendy-stitches', code: 'TLR2502', phone: '9848098765', name: 'Trendy Stitches', ownerName: 'Sunitha',
    tagline: 'Everyday wear', address: 'Film Nagar, Jubilee Hills', area: 'Film Nagar', pincode: '500096', since: 2018, km: 2.5,
    tags: ['Everyday', 'Quick'], image: 'asset:cover/trendy-stitches', ownerAvatar: 'asset:person/young', fastrack: false, sameDayVisit: true, online: true,
    days: [3, 4], rating: 4.5, reviewsCount: 980, ordersDone: 640, onTimePct: 94, joined: '2025-08-11T10:00:00+05:30', approved: true,
    deposit: { status: 'due' },
    gallery: [G.trendy, G.festiveAnarkali, G.greenSilkBlouse, G.redBlouse, G.pinkKurti, G.blouse, G.ref2, G.pinkChikankari, G.maggamSareeBlouse],
  },
  {
    id: 'elegant-trends', code: 'TLR2519', phone: '9848077788', name: 'Elegant Trends', ownerName: 'Swapna',
    tagline: 'Gowns & lehengas', address: 'Road No. 12, Banjara Hills', area: 'Banjara Hills', pincode: '500034', since: 2015, km: 3.0,
    tags: ['Lehengas'], image: 'asset:cover/elegant-trends', ownerAvatar: 'asset:person/elder', fastrack: false, sameDayVisit: false, online: true,
    days: [5, 6], rating: 4.4, reviewsCount: 760, ordersDone: 520, onTimePct: 93, joined: '2025-09-15T10:00:00+05:30', approved: true,
    deposit: { status: 'paid', method: 'bank', paidOn: '2025-10-09T10:45:00+05:30' },
    gallery: [G.elegant, G.bridalLehenga, G.wineGown, G.goldMaggamBride, G.bridePortrait, G.lehenga, G.orderLehenga, G.pinkGown, G.ref1, G.festiveAnarkali, G.gown],
  },
  {
    id: 'lakshmi-tailors', code: 'TLR2533', phone: '9848033344', name: 'Lakshmi Tailors', ownerName: 'Lakshmi Devi',
    tagline: 'Blouses & alterations', address: 'Yousufguda, Jubilee Hills', area: 'Yousufguda', pincode: '500045', since: 2010, km: 3.4,
    tags: ['Alterations'], image: 'asset:cover/shop-inside', ownerAvatar: 'asset:person/lakshmi', fastrack: true, sameDayVisit: true, online: true,
    days: [2, 3], rating: 4.6, reviewsCount: 540, ordersDone: 1460, onTimePct: 97, joined: '2025-10-03T10:00:00+05:30', approved: true,
    deposit: { status: 'waived' },
    gallery: [G.shopInside, G.maggamSareeBlouse, G.redBlouse, G.emeraldZariBlouse, G.greenSilkBlouse, G.sareeBlouse, G.orderBlouse, G.blouse, G.ref3, G.pinkKurti],
  },
  {
    id: 'swarna-designers', code: 'TLR2610', phone: '9700112233', name: 'Swarna Designers', ownerName: 'Swarna Latha',
    tagline: 'Bridal blouses', address: 'Plot 7, Botanical Garden Road, Kondapur', area: 'Kondapur', pincode: '500084', since: 2019, km: 8.6,
    tags: ['Bridal'], image: 'asset:cover/shop-inside', fastrack: false, sameDayVisit: true, online: false,
    days: [4, 5], rating: 0, reviewsCount: 0, ordersDone: 0, joined: '2026-12-22T15:30:00+05:30', approved: false,
    gallery: [G.shopInside, G.goldMaggamBride, G.maggamSareeBlouse, G.emeraldZariBlouse],
  },
  {
    id: 'navya-stitch-studio', code: 'TLR2627', phone: '9666778899', name: 'Navya Stitch Studio', ownerName: 'Navya Reddy',
    tagline: 'Kurtis & everyday wear', address: 'KPHB Colony, Phase 3, Kukatpally', area: 'Kukatpally', pincode: '500072', since: 2021, km: 11.2,
    tags: ['Kurtis'], image: 'asset:cover/trendy-stitches', fastrack: false, sameDayVisit: false, online: false,
    days: [3, 5], rating: 0, reviewsCount: 0, ordersDone: 0, joined: '2026-12-23T19:10:00+05:30', approved: false,
    gallery: [G.trendy, G.pinkKurti],
  },
];

/** Same prices the apps show today (shared/contract RATE_CARDS); new sign-ups start from the standard card. */
export const seedRateCard = (id: string) => RATE_CARDS[id] ?? RATE_CARDS['sri-vani']!;
