import { images } from '../assets/images';
import type { OrderMeasurements } from '../contract';
import type { Customer, VendorOrder } from '../types/models';
import { partner } from './partner';

/** Sample customers (same people & photos as the design). */
export const customers = {
  priya: { name: 'Priya Sharma', firstName: 'Priya', phone: '9876543210', avatar: images.people.priyaSharma, rating: 4.9, pastOrders: 3 },
  sneha: { name: 'Sneha Reddy', firstName: 'Sneha', phone: '9849012345', avatar: images.people.snehaReddy, rating: 4.7, pastOrders: 5 },
  anitha: { name: 'Anitha R', firstName: 'Anitha', phone: '9701234567', avatar: images.people.kamalaRao, rating: 4.6, pastOrders: 2 },
  kamala: { name: 'Kamala Rao', firstName: 'Kamala', phone: '9912345678', avatar: images.people.kamalaRao, rating: 4.8, pastOrders: 7 },
  divya: { name: 'Divya K', firstName: 'Divya', phone: '9885012345', avatar: images.people.priyaSharma, rating: 4.5, pastOrders: 4 },
} satisfies Record<string, Customer>;

/**
 * Measurements the partner took at past home visits — all 8 MEASUREMENT_FIELDS, in inches:
 * bust, waist, hip, shoulder, sleeve length, armhole, blouse length, neck depth front.
 */
const measured = {
  sneha: [34, 28, 36, 13.5, 10, 15, 14, 6],
  kamala: [40, 34, 42, 15.5, 11, 17.5, 15, 7],
  anitha: [38, 34, 40, 15, 11, 17, 15, 7],
  divya: [36, 30, 38, 14, 10, 16, 14, 6],
};

/** One person measured by this partner at the visit. */
const takenAt = (takenOn: string, person: string, values: number[]): OrderMeasurements => ({
  takenBy: partner.ownerName,
  takenOn,
  people: [{ person, values }],
});

/** Design levels the customers picked while booking (the admin's levels; charges from this boutique's prices). */
const BASIC = { name: 'Basic Design', kind: 'included', charge: 0 } as const;
/** Custom / bridal: the tailor quotes the design charge at the home visit. */
const CUSTOM_QUOTE = { name: 'Custom / Bridal Design', kind: 'quote', charge: 0 } as const;

const jubileeHills = 'Flat 402, 123 Pearl Plaza, Road No. 36, Jubilee Hills, Hyderabad 500033';

/**
 * One sample order per stage so every screen has realistic content.
 * MB1024 (Priya) is the design's hero order and starts as a NEW REQUEST, so the
 * whole partner flow can be walked: accept → visit → take measurements & fabric →
 * customer pays → stitching stages → handover → delivered.
 *
 * Identity (ids, customers, statuses; MB1024's items, visit and code) must equal the
 * cross-app fixtures in `src/contract/fixtures.ts` (`PARTNER_ORDERS`, `CUSTOMER_ORDERS`).
 * Requests (MB1024, MB1035) have NO measurements — the tailor takes them at the home visit;
 * every order past the visit (awaitingPayment onwards) carries them.
 * Prices only list the items — home visit / fastrack charges come from the contract's quote.
 */
export const seedOrders: VendorOrder[] = [
  {
    id: 'MB1024',
    customer: customers.priya,
    address: jubileeHills,
    area: 'Jubilee Hills',
    distanceKm: 1.4,
    title: 'Blouse × 2',
    items: [
      { name: 'Blouse', person: 'Priya', personAvatar: images.people.priyaSharma, price: 700, design: BASIC },
      { name: 'Blouse', person: 'Amma', personAvatar: images.people.kamalaRao, price: 700, design: BASIC },
    ],
    design: 'Round neck, elbow sleeves',
    note: 'Perfect fitting please. Add latkans at the back.',
    referencePhoto: images.designs.reference1,
    speed: 'standard',
    speedLabel: 'Standard 3–4 days',
    visit: { date: 'Wed, 3 Dec', time: '4:00 PM', code: 'TV1024', isToday: true },
    dueDate: 'Sat, 6 Dec',
    stage: 'request',
    progress: 0,
    respondMins: 29,
  },
  {
    id: 'MB1035',
    customer: customers.anitha,
    address: 'H.No 8-2-293, Road No. 12, Banjara Hills, Hyderabad 500034',
    area: 'Banjara Hills',
    distanceKm: 2.8,
    title: 'Kurthi Set',
    items: [{ name: 'Kurthi Set', person: 'Anitha', personAvatar: images.people.kamalaRao, price: 1000, design: CUSTOM_QUOTE }],
    design: 'Bridal: zardosi on the yoke, mirror work on sleeves',
    speed: 'standard',
    speedLabel: 'Standard 3–4 days',
    visit: { date: 'Thu, 4 Dec', time: '11:00 AM', code: 'TV1035', isToday: false },
    dueDate: 'Mon, 8 Dec',
    stage: 'request',
    progress: 0,
    respondMins: 52,
  },
  {
    id: 'MB1033',
    customer: customers.sneha,
    address: 'Villa 14, Aparna Hill Park, Gachibowli, Hyderabad 500032',
    area: 'Gachibowli',
    distanceKm: 4.6,
    title: 'Gown',
    items: [{ name: 'Gown', person: 'Sneha', personAvatar: images.people.snehaReddy, price: 1800, design: BASIC }],
    design: 'Sweetheart neck, flared',
    speed: 'standard',
    speedLabel: 'Standard 3–4 days',
    visit: { date: 'Wed, 3 Dec', time: '11:30 AM', code: 'TV1033', isToday: true },
    dueDate: 'Sun, 7 Dec',
    stage: 'awaitingPayment',
    progress: 5,
    measurements: takenAt('Wed, 3 Dec · 12:10 PM', 'Sneha', measured.sneha),
    fabric: { type: 'Georgette', colour: 'Wine', quantity: '1 pc · 4 m', lining: 'Provided by customer', photos: [images.fabrics.pink] },
  },
  {
    id: 'MB1032',
    customer: customers.sneha,
    address: 'Villa 14, Aparna Hill Park, Gachibowli, Hyderabad 500032',
    area: 'Gachibowli',
    distanceKm: 4.6,
    title: 'Lehenga Choli',
    items: [{ name: 'Lehenga Choli', person: 'Sneha', personAvatar: images.people.snehaReddy, price: 2000, design: BASIC }],
    design: 'Boat neck, can-can skirt',
    speed: 'fastrack',
    speedLabel: 'Fastrack 24 hrs',
    visit: { date: 'Mon, 1 Dec', time: '5:00 PM', code: 'TV1032', isToday: false },
    dueDate: 'Mon, 8 Dec',
    stage: 'stitching',
    progress: 25,
    measurements: takenAt('Mon, 1 Dec · 5:20 PM', 'Sneha', measured.sneha),
    paidAt: 'Mon, 1 Dec · 5:32 PM',
    fabric: { type: 'Silk', colour: 'Peach & Gold', quantity: '3 pcs', lining: 'Use ours (+₹0)', photos: [images.fabrics.pink] },
  },
  {
    id: 'MB1027',
    customer: customers.kamala,
    address: 'Plot 22, Road No. 5, Film Nagar, Hyderabad 500096',
    area: 'Film Nagar',
    distanceKm: 2.1,
    title: 'Blouse',
    items: [{ name: 'Blouse', person: 'Kamala', personAvatar: images.people.kamalaRao, price: 700, design: BASIC }],
    design: 'Boat neck, short sleeves',
    speed: 'standard',
    speedLabel: 'Standard 3–4 days',
    visit: { date: 'Sat, 29 Nov', time: '3:00 PM', code: 'TV1027', isToday: false },
    dueDate: 'Wed, 3 Dec',
    dueToday: true,
    stage: 'cutting',
    progress: 40,
    measurements: takenAt('Sat, 29 Nov · 3:20 PM', 'Kamala', measured.kamala),
    paidAt: 'Sat, 29 Nov · 3:40 PM',
  },
  {
    id: 'MB1019',
    customer: customers.anitha,
    address: 'H.No 8-2-293, Road No. 12, Banjara Hills, Hyderabad 500034',
    area: 'Banjara Hills',
    distanceKm: 2.8,
    title: 'Kurthi Set',
    items: [{ name: 'Kurthi Set', person: 'Anitha', personAvatar: images.people.kamalaRao, price: 1700, design: BASIC }],
    design: 'A-line, mandarin collar',
    speed: 'standard',
    speedLabel: 'Standard 3–4 days',
    visit: { date: 'Fri, 28 Nov', time: '12:00 PM', code: 'TV1019', isToday: false },
    dueDate: 'Fri, 5 Dec',
    stage: 'qualityCheck',
    progress: 85,
    measurements: takenAt('Fri, 28 Nov · 12:20 PM', 'Anitha', measured.anitha),
    paidAt: 'Fri, 28 Nov · 12:35 PM',
  },
  {
    id: 'MB1028',
    customer: customers.kamala,
    address: 'Plot 22, Road No. 5, Film Nagar, Hyderabad 500096',
    area: 'Film Nagar',
    distanceKm: 2.1,
    title: 'Saree Blouse',
    items: [{ name: 'Saree Blouse', person: 'Kamala', personAvatar: images.people.kamalaRao, price: 700, design: BASIC }],
    design: 'Deep back, elbow sleeves',
    speed: 'standard',
    speedLabel: 'Standard 3–4 days',
    visit: { date: 'Thu, 27 Nov', time: '4:30 PM', code: 'TV1028', isToday: false },
    dueDate: 'Wed, 3 Dec',
    dueToday: true,
    deliverAt: '6:30 PM',
    stage: 'ready',
    progress: 100,
    measurements: takenAt('Thu, 27 Nov · 4:50 PM', 'Kamala', measured.kamala),
    paidAt: 'Thu, 27 Nov · 5:05 PM',
  },
  {
    id: 'MB1022',
    customer: customers.divya,
    address: 'H.No 8-2-684, Road No. 45, Jubilee Hills, Hyderabad 500033',
    area: 'Jubilee Hills',
    distanceKm: 1.9,
    title: 'Kurthi',
    items: [{ name: 'Kurthi', person: 'Divya', personAvatar: images.people.priyaSharma, price: 900, design: BASIC }],
    design: 'Angrakha, full sleeves',
    speed: 'standard',
    speedLabel: 'Standard 3–4 days',
    visit: { date: 'Wed, 26 Nov', time: '6:00 PM', code: 'TV1022', isToday: false },
    dueDate: 'Thu, 4 Dec',
    deliverAt: 'Tomorrow 11 AM',
    stage: 'ready',
    progress: 100,
    measurements: takenAt('Wed, 26 Nov · 6:20 PM', 'Divya', measured.divya),
    paidAt: 'Wed, 26 Nov · 6:31 PM',
  },
  {
    id: 'MB1011',
    customer: customers.sneha,
    address: 'Villa 14, Aparna Hill Park, Gachibowli, Hyderabad 500032',
    area: 'Gachibowli',
    distanceKm: 4.6,
    title: 'Gown',
    items: [{ name: 'Gown', person: 'Sneha', personAvatar: images.people.snehaReddy, price: 1900, design: BASIC }],
    design: 'Off-shoulder, floor length',
    speed: 'standard',
    speedLabel: 'Standard 3–4 days',
    visit: { date: 'Sat, 22 Nov', time: '2:00 PM', code: 'TV1011', isToday: false },
    dueDate: 'Thu, 27 Nov',
    stage: 'delivered',
    progress: 100,
    measurements: takenAt('Sat, 22 Nov · 2:15 PM', 'Sneha', measured.sneha),
    paidAt: 'Sat, 22 Nov · 2:30 PM',
    // Sneha paid the rest in cash to the delivery partner, so only the remainder went to the wallet.
    balance: { method: 'cash', paidAt: 'Thu, 27 Nov · 6:10 PM' },
    deliveredBy: 'partner',
    deliveredAt: 'Thu, 27 Nov · 6:10 PM',
    review: { rating: 5, text: 'Beautiful gown, loved the finishing!', tags: ['Neat finishing', 'On time'] },
  },
];
