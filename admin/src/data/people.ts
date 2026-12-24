import { PLATFORM_SETTINGS, RATE_CARDS, rateCardOf, DRESS_COMMISSION_PCT } from '../contract';
import type { Boutique, Customer, DeliveryAgent, KycDoc } from '../types/models';
import { images } from './images';

const addr = (id: string, line: string, area: string, pincode: string, label: 'Home' | 'Work' | 'Other' = 'Home') => ({
  id,
  label,
  line,
  area,
  city: 'Hyderabad',
  pincode,
});

/** Priya and the partner app's customers first (same people as the apps), then more sign-ups. */
export const seedCustomers: Customer[] = [
  {
    id: 'c-priya',
    name: 'Priya Sharma',
    phone: '9876543210',
    email: 'priya.sharma@example.com',
    area: 'Jubilee Hills',
    city: 'Hyderabad',
    avatar: images.people.priya,
    joinedOn: '2025-08-14T10:20:00',
    status: 'active',
    referralCode: 'PRIYA100',
    rewardsBalance: 125,
    addresses: [
      addr('a1', 'Flat 302, Pearl Plaza, Road No. 36', 'Jubilee Hills', '500033'),
      addr('a2', '4th Floor, Cyber Towers, HITEC City', 'Madhapur', '500081', 'Work'),
    ],
  },
  { id: 'c-sneha', name: 'Sneha Reddy', phone: '9849012345', area: 'Gachibowli', city: 'Hyderabad', avatar: images.people.young, joinedOn: '2025-09-02T18:05:00', status: 'active', referralCode: 'SNEHA100', rewardsBalance: 100, addresses: [addr('a1', 'Villa 14, Aparna Hill Park', 'Gachibowli', '500032')] },
  { id: 'c-anitha', name: 'Anitha R', phone: '9701234567', area: 'Banjara Hills', city: 'Hyderabad', avatar: images.people.elder, joinedOn: '2025-10-11T12:40:00', status: 'active', referralCode: 'ANITHA100', rewardsBalance: 0, addresses: [addr('a1', 'H.No 8-2-293, Road No. 12', 'Banjara Hills', '500034')] },
  { id: 'c-kamala', name: 'Kamala Rao', phone: '9912345678', area: 'Film Nagar', city: 'Hyderabad', avatar: images.people.elder, joinedOn: '2025-07-21T09:15:00', status: 'active', referralCode: 'KAMALA100', rewardsBalance: 50, addresses: [addr('a1', 'Plot 22, Road No. 5', 'Film Nagar', '500096')] },
  { id: 'c-divya', name: 'Divya K', phone: '9885012345', area: 'Jubilee Hills', city: 'Hyderabad', avatar: images.people.priya, joinedOn: '2025-11-30T16:45:00', status: 'active', referralCode: 'DIVYA100', rewardsBalance: 25, addresses: [addr('a1', 'H.No 8-2-684, Road No. 45', 'Jubilee Hills', '500033')] },
  ...(
    [
      ['Meena Kumari', '9848123456', 'Kondapur', '2026-01-09'],
      ['Lavanya P', '9866234567', 'Madhapur', '2026-02-14'],
      ['Swathi G', '9700345678', 'Kukatpally', '2026-03-03'],
      ['Haritha N', '9959456789', 'Ameerpet', '2026-04-18'],
      ['Bhavana S', '9640567890', 'Banjara Hills', '2026-05-26'],
      ['Deepika M', '9533678901', 'Manikonda', '2026-06-30'],
      ['Keerthi V', '9391789012', 'Gachibowli', '2026-08-07'],
      ['Ramya T', '9177890123', 'Begumpet', '2026-09-12'],
      ['Pooja J', '9010901234', 'Somajiguda', '2026-10-01'],
      ['Sravani B', '8885012345', 'Miyapur', '2026-11-05'],
      ['Nikhila R', '8790123456', 'Jubilee Hills', '2026-11-28'],
      ['Aishwarya L', '8686234567', 'Tolichowki', '2026-12-10'],
      ['Mounika D', '8500345678', 'Film Nagar', '2026-12-19'],
      ['Tejaswini K', '8341456789', 'Kondapur', '2026-12-23'],
    ] as const
  ).map(([name, phone, area, day], i): Customer => ({
    id: `c-${name.split(' ')[0]!.toLowerCase()}`,
    name,
    phone,
    area,
    city: 'Hyderabad',
    joinedOn: `${day}T1${i % 10}:15:00`,
    status: i === 6 ? 'blocked' : 'active',
    referralCode: `${name.split(' ')[0]!.toUpperCase()}100`,
    rewardsBalance: 0,
    addresses: [addr('a1', `H.No ${10 + i}-${3 + i}, Street ${i + 2}`, area, `5000${30 + i}`)],
  })),
];

const verifiedKyc = (): KycDoc[] => [
  { id: 'aadhaar-front', title: 'Aadhaar card (front)', status: 'verified' },
  { id: 'aadhaar-back', title: 'Aadhaar card (back)', status: 'verified' },
  { id: 'shop-front', title: 'Shop front photo', status: 'verified' },
  { id: 'shop-inside', title: 'Inside shop photo', status: 'verified' },
  { id: 'gst', title: 'GST certificate (optional)', status: 'missing' },
];

type BoutiqueSeed = Omit<Boutique, 'rateCard' | 'dressCommissionPct' | 'kyc' | 'withdrawalsThisWeek'> &
  Partial<Pick<Boutique, 'kyc' | 'withdrawalsThisWeek'>>;

const b = (s: BoutiqueSeed): Boutique => ({
  kyc: verifiedKyc(),
  withdrawalsThisWeek: 0,
  ...s,
  rateCard: RATE_CARDS[s.id] ?? rateCardOf(s.id),
  dressCommissionPct: DRESS_COMMISSION_PCT[s.id] ?? PLATFORM_SETTINGS.defaultDressCommissionPct,
});

/** The six boutiques of the apps, then two new sign-ups waiting for approval. */
export const seedBoutiques: Boutique[] = [
  b({ id: 'sri-vani', name: 'Sri Vani Boutique', owner: 'Lakshmi Devi', phone: '9848012345', email: 'srivani.boutique@example.com', area: 'Jubilee Hills', address: 'Road No. 10, Jubilee Hills', since: 2014, image: images.boutiques.sriVani, ownerAvatar: images.people.lakshmi, joinedOn: '2025-06-02T10:00:00', status: 'approved', online: true, rating: 4.8, reviews: 3200, ordersDone: 1240, galleryCount: 12, wallet: 12400, withdrawalsThisWeek: 1, bank: { name: 'HDFC Bank', account: '50100234564417', ifsc: 'HDFC0001234' } }),
  b({ id: 'ritu-designer-studio', name: 'Ritu Designer Studio', owner: 'Ritu Sharma', phone: '9848055544', area: 'Jubilee Hills', address: 'Road No. 45, Jubilee Hills', since: 2016, image: images.boutiques.ritu, ownerAvatar: images.people.young, joinedOn: '2025-06-20T10:00:00', status: 'approved', online: true, rating: 4.7, reviews: 1800, ordersDone: 860, galleryCount: 10, wallet: 8650, bank: { name: 'ICICI Bank', account: '002301567812', ifsc: 'ICIC0000023' } }),
  b({ id: 'manju-fashion-hub', name: 'Manju Fashion Hub', owner: 'Manju Rani', phone: '9849011122', area: 'Banjara Hills', address: 'Road No. 2, Banjara Hills', since: 2012, image: images.boutiques.manju, ownerAvatar: images.people.elder, joinedOn: '2025-07-04T10:00:00', status: 'approved', online: true, rating: 4.6, reviews: 1200, ordersDone: 1020, galleryCount: 11, wallet: 5400, withdrawalsThisWeek: 2, bank: { name: 'State Bank of India', account: '30987654321', ifsc: 'SBIN0011223' } }),
  b({ id: 'trendy-stitches', name: 'Trendy Stitches', owner: 'Sunitha', phone: '9848098765', area: 'Film Nagar', address: 'Film Nagar, Jubilee Hills', since: 2018, image: images.boutiques.trendy, ownerAvatar: images.people.young, joinedOn: '2025-08-11T10:00:00', status: 'approved', online: false, rating: 4.5, reviews: 980, ordersDone: 640, galleryCount: 9, wallet: 3120, bank: { name: 'Axis Bank', account: '917020045671234', ifsc: 'UTIB0000456' } }),
  b({ id: 'elegant-trends', name: 'Elegant Trends', owner: 'Swapna', phone: '9848077788', area: 'Banjara Hills', address: 'Road No. 12, Banjara Hills', since: 2015, image: images.boutiques.elegant, ownerAvatar: images.people.elder, joinedOn: '2025-09-15T10:00:00', status: 'approved', online: true, rating: 4.4, reviews: 760, ordersDone: 520, galleryCount: 11, wallet: 2760, bank: { name: 'Kotak Mahindra Bank', account: '4512367890', ifsc: 'KKBK0007581' } }),
  b({ id: 'lakshmi-tailors', name: 'Lakshmi Tailors', owner: 'Lakshmi Devi', phone: '9848033344', area: 'Yousufguda', address: 'Yousufguda, Jubilee Hills', since: 2010, image: images.boutiques.inside, ownerAvatar: images.people.lakshmi, joinedOn: '2025-10-03T10:00:00', status: 'approved', online: true, rating: 4.6, reviews: 540, ordersDone: 1460, galleryCount: 10, wallet: 4980, bank: { name: 'Bank of Baroda', account: '78900100023456', ifsc: 'BARB0YOUSUF' } }),
  b({
    id: 'swarna-designers',
    name: 'Swarna Designers',
    owner: 'Swarna Latha',
    phone: '9700112233',
    area: 'Kondapur',
    address: 'Plot 7, Botanical Garden Road, Kondapur',
    since: 2019,
    image: images.boutiques.inside,
    joinedOn: '2026-12-22T15:30:00',
    status: 'pending',
    online: false,
    rating: 0,
    reviews: 0,
    ordersDone: 0,
    galleryCount: 4,
    wallet: 0,
    bank: { name: 'HDFC Bank', account: '50100998877665', ifsc: 'HDFC0004567' },
    kyc: [
      { id: 'aadhaar-front', title: 'Aadhaar card (front)', status: 'pending' },
      { id: 'aadhaar-back', title: 'Aadhaar card (back)', status: 'pending' },
      { id: 'shop-front', title: 'Shop front photo', status: 'pending' },
      { id: 'shop-inside', title: 'Inside shop photo', status: 'pending' },
      { id: 'gst', title: 'GST certificate (optional)', status: 'missing' },
    ],
  }),
  b({
    id: 'navya-stitch-studio',
    name: 'Navya Stitch Studio',
    owner: 'Navya Reddy',
    phone: '9666778899',
    area: 'Kukatpally',
    address: 'KPHB Colony, Phase 3, Kukatpally',
    since: 2021,
    image: images.boutiques.trendy,
    joinedOn: '2026-12-23T19:10:00',
    status: 'pending',
    online: false,
    rating: 0,
    reviews: 0,
    ordersDone: 0,
    galleryCount: 2,
    wallet: 0,
    bank: { name: 'State Bank of India', account: '31234509876', ifsc: 'SBIN0020345' },
    kyc: [
      { id: 'aadhaar-front', title: 'Aadhaar card (front)', status: 'pending' },
      { id: 'aadhaar-back', title: 'Aadhaar card (back)', status: 'pending' },
      { id: 'shop-front', title: 'Shop front photo', status: 'missing' },
      { id: 'shop-inside', title: 'Inside shop photo', status: 'pending' },
      { id: 'gst', title: 'GST certificate (optional)', status: 'missing' },
    ],
  }),
];

export const seedAgents: DeliveryAgent[] = [
  { id: 'ag-ramesh', name: 'Ramesh', phone: '9700011223', area: 'Jubilee Hills', vehicle: 'Bike · TS09 EK 4521', active: true },
  { id: 'ag-suresh', name: 'Suresh Kumar', phone: '9700022334', area: 'Banjara Hills', vehicle: 'Bike · TS09 FA 1187', active: true },
  { id: 'ag-imran', name: 'Imran', phone: '9700033445', area: 'Gachibowli', vehicle: 'Scooter · TS07 GH 9034', active: true },
  { id: 'ag-venu', name: 'Venu', phone: '9700044556', area: 'Kukatpally', vehicle: 'Bike · TS08 JK 2210', active: false },
];
