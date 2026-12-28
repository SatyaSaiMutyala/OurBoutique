import { images } from '../assets/images';
import { CUSTOMER_MEASUREMENTS, CUSTOMER_ORDERS, CUSTOMER_SNAPSHOT, fixtureStitching, quoteOrder, type OrderFixture } from '../contract';
import type { Order } from '../types/models';
import { visitAddress } from './user';

const lakshmi = { name: 'Lakshmi Devi', phone: '9848012345', avatar: images.people.lakshmiDevi };

/** Web-only details of each sample order; identity, status and prices come from the contract fixtures. */
type SeedExtras = Pick<Order, 'design' | 'image' | 'bookedOn' | 'tailor'> &
  Partial<
    Pick<
      Order,
      | 'fabric'
      | 'measuredOn'
      | 'paidOn'
      | 'paidWith'
      | 'transactionId'
      | 'stitchedOn'
      | 'readyBy'
      | 'outForDeliveryAt'
      | 'deliveryAgent'
      | 'deliveredOn'
      | 'balance'
      | 'rating'
      | 'review'
    >
  >;

/** Pictures and notes of the sample orders the API doesn't keep yet (utils/orderView adds them). */
export const SAMPLE_ORDER_EXTRAS: Record<string, SeedExtras> = {
  MB1024: {
    design: 'Round neck, elbow',
    image: images.looks.redBlouse,
    bookedOn: 'Wed, 3 Dec · 9:30 AM',
    tailor: lakshmi,
    fabric: {
      type: 'Blouse piece',
      colour: 'Pink & Blue',
      quantity: '2 pcs · 1 m each',
      photos: [images.fabrics.pink, images.fabrics.blue],
    },
    measuredOn: 'Wed, 3 Dec · 4:30 PM',
    paidOn: 'Wed, 3 Dec · 4:40 PM',
    paidWith: 'PhonePe UPI',
    transactionId: 'T2612031640118',
    stitchedOn: 'Fri, 5 Dec',
    readyBy: 'Sat, 6 Dec',
    outForDeliveryAt: 'Sat, 6 Dec',
    deliveryAgent: { name: 'Ramesh', phone: '9700011223', etaMins: 20 },
  },
  MB1039: {
    design: 'Sweetheart neck, full sleeve',
    image: images.looks.festiveAnarkali,
    bookedOn: 'Sun, 7 Dec · 8:15 PM',
    tailor: { name: 'Sunitha', phone: '9848098765', avatar: images.people.customerYoung },
    fabric: {
      type: 'Georgette',
      colour: 'Green',
      quantity: '1 pc · 3.5 m',
      photos: [images.looks.festiveAnarkali],
    },
    measuredOn: 'Mon, 8 Dec · 6:20 PM',
    readyBy: 'Fri, 12 Dec',
  },
  MB1031: {
    design: 'Boat neck, maggam',
    image: images.looks.bridalLehenga,
    bookedOn: 'Sun, 7 Dec · 11:10 AM',
    tailor: { name: 'Manju Rani', phone: '9849011122', avatar: images.people.customerElder },
  },
  MB0987: {
    design: 'Round neck, 3/4 sleeve',
    image: images.looks.pinkKurti,
    bookedOn: 'Fri, 14 Nov',
    tailor: { name: 'Ritu Sharma', phone: '9848055544', avatar: images.people.customerYoung },
    measuredOn: 'Fri, 14 Nov',
    paidOn: 'Fri, 14 Nov',
    paidWith: 'Google Pay',
    balance: { method: 'online', paidOn: '18 Nov', paidWith: 'Google Pay' },
    deliveredOn: '18 Nov',
    rating: 5,
  },
  MB0921: {
    design: 'V neck, sleeveless',
    image: images.looks.wineGown,
    bookedOn: 'Mon, 27 Oct',
    tailor: { name: 'Swapna', phone: '9848077788', avatar: images.people.customerElder },
    measuredOn: 'Tue, 28 Oct',
    paidOn: 'Tue, 28 Oct',
    paidWith: 'PhonePe UPI',
    balance: { method: 'cash', paidOn: '2 Nov', paidWith: 'Cash' },
    deliveredOn: '2 Nov',
    rating: 4,
  },
};

/** "Priya · Amma" — each person once, in item order. */
const peopleOf = (f: OrderFixture) => [...new Set(f.items.map(i => i.person))].join(' · ');

function toOrder(f: OrderFixture): Order {
  const extras = SAMPLE_ORDER_EXTRAS[f.id];
  if (!extras) throw new Error(`Missing web seed details for ${f.id}`);
  const status = CUSTOMER_SNAPSHOT[f.id];
  if (!status) throw new Error(`Missing customer status for ${f.id}`);
  const bill = quoteOrder({ stitching: fixtureStitching(f), fastrack: f.fastrack, itemsLabel: f.title }).customerLines;
  return {
    id: f.id,
    item: f.title,
    people: peopleOf(f),
    boutiqueId: f.boutiqueId,
    status,
    bill,
    speed: f.fastrack ? 'fastrack' : 'standard',
    visit: { ...f.visit, address: visitAddress },
    measurements: CUSTOMER_MEASUREMENTS[f.id],
    ...extras,
  };
}

/**
 * Sample orders — built from the shared contract fixtures (same ids, boutiques, items, prices
 * and visit codes as the customer app), one per stage so the whole lifecycle can be demoed:
 *   MB1024 out for delivery, balance due (Track page) · MB1039 advance due (after measurements)
 *   MB1031 visit scheduled · MB0987 / MB0921 delivered.
 */
export const seedOrders: Order[] = CUSTOMER_ORDERS.map(toOrder);
