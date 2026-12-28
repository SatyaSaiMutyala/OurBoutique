import { images } from '../assets/images';
import { CUSTOMER_MEASUREMENTS, CUSTOMER_ORDERS, CUSTOMER_SNAPSHOT, fixtureStitching, hasMeasurements, quoteOrder, type OrderFixture } from '../contract';
import type { Order } from '../types/models';
import { findBoutique, tailorFor } from './boutiques';
import { homeVisitAddress } from './user';

/** App-only details of a sample order (photo, notes, timestamps) — identity comes from the contract. */
export type SeedExtras = Pick<Order, 'details' | 'image' | 'bookedOn'> &
  Partial<
    Pick<
      Order,
      | 'paidOn'
      | 'transactionId'
      | 'readyBy'
      | 'outForDeliveryAt'
      | 'deliveredOn'
      | 'deliveryAgent'
      | 'deliveryEtaMins'
      | 'rated'
      | 'balance'
    >
  >;

/** Also laid over the same orders when they come from the API (their pictures and notes aren’t stored there yet). */
export const SAMPLE_ORDER_EXTRAS: Record<string, SeedExtras> = {
  MB1024: {
    details: 'Priya · Amma · Pink & Blue',
    image: images.orders.blouse,
    bookedOn: 'Wed, 3 Dec · 9:30 AM',
    paidOn: 'Wed, 3 Dec · 4:45 PM',
    transactionId: 'T2612031645102',
    readyBy: 'Tue, 9 Dec',
    outForDeliveryAt: 'Tue, 9 Dec · 5:10 PM',
    deliveryAgent: 'Ramesh',
    deliveryEtaMins: 20,
  },
  MB1039: {
    details: 'Priya · Green georgette',
    image: images.categories.anarkali,
    bookedOn: 'Sun, 7 Dec · 10:00 AM',
    readyBy: 'Fri, 12 Dec',
  },
  MB1031: {
    details: 'Priya · Maroon silk',
    image: images.orders.lehengaCholi,
    bookedOn: 'Sun, 7 Dec · 11:10 AM',
  },
  MB0987: {
    details: 'Priya · Cotton print',
    image: images.orders.kurthiSet,
    bookedOn: 'Fri, 14 Nov',
    paidOn: 'Fri, 14 Nov',
    deliveredOn: '18 Nov',
    rated: true,
    balance: { method: 'online', paidOn: '18 Nov', paidWith: 'Google Pay' },
  },
  MB0921: {
    details: 'Priya · Wine net',
    image: images.orders.gown,
    bookedOn: 'Mon, 27 Oct',
    paidOn: 'Tue, 28 Oct',
    deliveredOn: '2 Nov',
    rated: true,
    balance: { method: 'cash', paidOn: '2 Nov', paidWith: 'Cash' },
  },
};

function seedOrder(fixture: OrderFixture): Order {
  const boutique = findBoutique(fixture.boutiqueId);
  const extras = SAMPLE_ORDER_EXTRAS[fixture.id];
  const status = CUSTOMER_SNAPSHOT[fixture.id];
  if (!boutique || !extras || !status) {
    throw new Error(`Sample order ${fixture.id} is out of sync with shared/contract/fixtures.ts`);
  }
  const quote = quoteOrder({ stitching: fixtureStitching(fixture), fastrack: fixture.fastrack, itemsLabel: fixture.title });
  return {
    ...extras,
    id: fixture.id,
    item: fixture.title,
    boutique: fixture.boutique,
    boutiqueId: fixture.boutiqueId,
    boutiqueImage: boutique.image,
    status,
    fastrack: fixture.fastrack,
    bill: quote.customerLines,
    visit: { ...fixture.visit, address: homeVisitAddress },
    tailor: tailorFor(fixture.boutiqueId),
    // The tailor's measurements from the home visit (none before the visit, e.g. MB1031).
    measurements: hasMeasurements(status) ? CUSTOMER_MEASUREMENTS[fixture.id] : undefined,
  };
}

/**
 * Priya's sample orders — identity, status and prices come from the shared contract
 * (`CUSTOMER_ORDERS` + `CUSTOMER_SNAPSHOT` + `quoteOrder`), so they match the customer web
 * and the partner app. See docs/ORDER_FLOW.md.
 */
export const seedOrders: Order[] = CUSTOMER_ORDERS.map(seedOrder);
