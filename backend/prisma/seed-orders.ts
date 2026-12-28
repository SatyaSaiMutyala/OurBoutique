/**
 * Sample tailoring orders and delivery partners (Phase 4): the same ids, people, boutiques, items and
 * stages the admin panel and the apps show (shared/contract fixtures), one order at every stage.
 */
import { APP_SETTINGS, CUSTOMER_MEASUREMENTS, ORDER_STATUSES, itemsTitle, quoteOrder, type OrderMeasurements, type OrderStatus } from '../src/contract/index.js';

export const AGENT_SEEDS = [
  { id: 'ag-ramesh', name: 'Ramesh', phone: '9700011223', area: 'Jubilee Hills', vehicle: 'Bike · TS09 EK 4521', active: true },
  { id: 'ag-suresh', name: 'Suresh Kumar', phone: '9700022334', area: 'Banjara Hills', vehicle: 'Bike · TS09 FA 1187', active: true },
  { id: 'ag-imran', name: 'Imran', phone: '9700033445', area: 'Gachibowli', vehicle: 'Scooter · TS07 GH 9034', active: true },
  { id: 'ag-venu', name: 'Venu', phone: '9700044556', area: 'Kukatpally', vehicle: 'Bike · TS08 JK 2210', active: false },
];

type Design = 'basic' | 'medium' | 'heavy' | 'custom';
const DESIGN: Record<Design, { name: string; kind: 'included' | 'extra' | 'quote' }> = {
  basic: { name: 'Basic Design', kind: 'included' },
  medium: { name: 'Medium Design', kind: 'extra' },
  heavy: { name: 'Heavy Design', kind: 'extra' },
  custom: { name: 'Custom / Bridal Design', kind: 'quote' },
};
const SERVICE_OF: Record<string, string> = {
  blouse: 'blouse',
  'saree-blouse': 'saree-blouse',
  lehenga: 'lehenga',
  gown: 'gown',
  'kurti-set': 'kurthi',
  anarkali: 'kurthi',
  'straight-kurthi': 'kurthi',
};

type SeedItem = { itemId: string; name: string; person: string; price: number; design?: Design };
const item = (itemId: string, name: string, person: string, price: number, design: Design = 'basic'): SeedItem => ({ itemId, name, person, price, design });

const measured = (takenBy: string, takenOn: string, person: string, values: number[]): OrderMeasurements => ({ takenBy, takenOn, people: [{ person, values }] });
const SNEHA = [34, 28, 36, 13.5, 10, 15, 14, 6];
const KAMALA = [40, 34, 42, 15.5, 11, 17.5, 15, 7];
const ANITHA = [38, 34, 40, 15, 11, 17, 15, 7];
const DIVYA = [36, 30, 38, 14, 10, 16, 14, 6];

export type OrderSeed = {
  id: string;
  phone: string;
  boutiqueId: string;
  items: SeedItem[];
  fastrack?: boolean;
  status: OrderStatus;
  createdOn: string;
  visit: { date: string; time: string; address: string; area: string };
  measurements?: OrderMeasurements;
  advance?: { on: string; method: string };
  balance?: { method: 'online' | 'cash'; on: string };
  deliveredOn?: string;
  agentId?: string;
  rating?: number;
  /** The words with the rating (Phase 9 reviews). */
  review?: string;
  cancelReason?: string;
  cancelledBy?: 'customer' | 'partner';
};

const PRIYA = '9876543210';
const PRIYA_HOME = { address: 'Flat 302, Pearl Plaza, Road No. 36, Jubilee Hills', area: 'Jubilee Hills' };

export const ORDER_SEEDS: OrderSeed[] = [
  { id: 'MB1044', phone: '8341456789', boutiqueId: 'manju-fashion-hub', items: [item('saree-blouse', 'Saree Blouse', 'Tejaswini', 650)], status: 'request', createdOn: '2026-12-24T09:40:00', visit: { date: '2026-12-26', time: '12:00 PM', address: 'H.No 23-16, Street 15, Kondapur', area: 'Kondapur' } },
  { id: 'MB1043', phone: '8500345678', boutiqueId: 'trendy-stitches', items: [item('anarkali', 'Anarkali Kurthi', 'Mounika', 2100, 'heavy')], fastrack: true, status: 'accepted', createdOn: '2026-12-23T18:20:00', visit: { date: '2026-12-25', time: '6:00 PM', address: 'H.No 22-15, Street 14, Film Nagar', area: 'Film Nagar' } },
  { id: 'MB1042', phone: '8686234567', boutiqueId: 'elegant-trends', items: [item('lehenga', 'Lehenga Choli', 'Aishwarya', 2000, 'custom')], status: 'request', createdOn: '2026-12-23T11:05:00', visit: { date: '2026-12-27', time: '4:00 PM', address: 'H.No 21-14, Street 13, Tolichowki', area: 'Tolichowki' } },
  { id: 'MB1041', phone: '8790123456', boutiqueId: 'sri-vani', items: [item('blouse', 'Blouse', 'Nikhila', 900, 'medium'), item('blouse', 'Blouse', 'Amma', 700)], status: 'rejected', createdOn: '2026-12-21T10:30:00', visit: { date: '2026-12-22', time: '10:00 AM', address: 'H.No 20-13, Street 12, Jubilee Hills', area: 'Jubilee Hills' }, cancelReason: 'Boutique was fully booked', cancelledBy: 'partner' },
  { id: 'MB1035', phone: '9701234567', boutiqueId: 'sri-vani', items: [item('kurti-set', 'Kurthi Set', 'Anitha', 1000)], status: 'request', createdOn: '2026-12-24T08:55:00', visit: { date: '2026-12-25', time: '12:00 PM', address: 'H.No 8-2-293, Road No. 12, Banjara Hills', area: 'Banjara Hills' } },
  { id: 'MB1024', phone: PRIYA, boutiqueId: 'sri-vani', items: [item('blouse', 'Blouse', 'Priya', 700), item('blouse', 'Blouse', 'Amma', 700)], status: 'outForDelivery', createdOn: '2026-12-17T09:30:00', visit: { date: '2026-12-17', time: '4:00 PM', ...PRIYA_HOME }, measurements: CUSTOMER_MEASUREMENTS.MB1024, advance: { on: '2026-12-17T16:40:00', method: 'PhonePe UPI' }, agentId: 'ag-ramesh' },
  { id: 'MB1039', phone: PRIYA, boutiqueId: 'trendy-stitches', items: [item('anarkali', 'Anarkali Kurthi', 'Priya', 1500)], status: 'awaitingPayment', createdOn: '2026-12-20T20:15:00', visit: { date: '2026-12-22', time: '6:00 PM', ...PRIYA_HOME }, measurements: CUSTOMER_MEASUREMENTS.MB1039 },
  { id: 'MB1031', phone: PRIYA, boutiqueId: 'manju-fashion-hub', items: [item('lehenga', 'Lehenga Choli', 'Priya', 2000)], status: 'accepted', createdOn: '2026-12-21T11:10:00', visit: { date: '2026-12-28', time: '6:00 PM', ...PRIYA_HOME } },
  { id: 'MB1033', phone: '9849012345', boutiqueId: 'sri-vani', items: [item('gown', 'Gown', 'Sneha', 1800)], status: 'awaitingPayment', createdOn: '2026-12-22T08:10:00', visit: { date: '2026-12-24', time: '10:00 AM', address: 'Villa 14, Aparna Hill Park, Gachibowli', area: 'Gachibowli' }, measurements: measured('Lakshmi Devi', 'Thu, 24 Dec · 10:40 AM', 'Sneha', SNEHA) },
  { id: 'MB1032', phone: '9849012345', boutiqueId: 'sri-vani', items: [item('lehenga', 'Lehenga Choli', 'Sneha', 2000)], fastrack: true, status: 'stitching', createdOn: '2026-12-19T15:00:00', visit: { date: '2026-12-20', time: '4:00 PM', address: 'Villa 14, Aparna Hill Park, Gachibowli', area: 'Gachibowli' }, measurements: measured('Lakshmi Devi', 'Sun, 20 Dec · 4:20 PM', 'Sneha', SNEHA), advance: { on: '2026-12-20T16:32:00', method: 'Google Pay' } },
  { id: 'MB1027', phone: '9912345678', boutiqueId: 'sri-vani', items: [item('blouse', 'Blouse', 'Kamala', 700)], status: 'cutting', createdOn: '2026-12-18T12:00:00', visit: { date: '2026-12-19', time: '2:00 PM', address: 'Plot 22, Road No. 5, Film Nagar', area: 'Film Nagar' }, measurements: measured('Lakshmi Devi', 'Sat, 19 Dec · 2:20 PM', 'Kamala', KAMALA), advance: { on: '2026-12-19T14:40:00', method: 'PhonePe UPI' } },
  { id: 'MB1019', phone: '9701234567', boutiqueId: 'sri-vani', items: [item('kurti-set', 'Kurthi Set', 'Anitha', 1700, 'custom')], status: 'qualityCheck', createdOn: '2026-12-15T10:00:00', visit: { date: '2026-12-16', time: '12:00 PM', address: 'H.No 8-2-293, Road No. 12, Banjara Hills', area: 'Banjara Hills' }, measurements: measured('Lakshmi Devi', 'Wed, 16 Dec · 12:20 PM', 'Anitha', ANITHA), advance: { on: '2026-12-16T12:35:00', method: 'Card' } },
  { id: 'MB1028', phone: '9912345678', boutiqueId: 'sri-vani', items: [item('saree-blouse', 'Saree Blouse', 'Kamala', 700)], status: 'ready', createdOn: '2026-12-16T09:00:00', visit: { date: '2026-12-17', time: '10:00 AM', address: 'Plot 22, Road No. 5, Film Nagar', area: 'Film Nagar' }, measurements: measured('Lakshmi Devi', 'Thu, 17 Dec · 10:30 AM', 'Kamala', KAMALA), advance: { on: '2026-12-17T10:45:00', method: 'PhonePe UPI' } },
  { id: 'MB1022', phone: '9885012345', boutiqueId: 'sri-vani', items: [item('straight-kurthi', 'Straight Kurthi', 'Divya', 900)], status: 'ready', createdOn: '2026-12-14T17:30:00', visit: { date: '2026-12-15', time: '6:00 PM', address: 'H.No 8-2-684, Road No. 45, Jubilee Hills', area: 'Jubilee Hills' }, measurements: measured('Lakshmi Devi', 'Tue, 15 Dec · 6:20 PM', 'Divya', DIVYA), advance: { on: '2026-12-15T18:31:00', method: 'Google Pay' } },
  { id: 'MB1011', phone: '9849012345', boutiqueId: 'sri-vani', items: [item('gown', 'Gown', 'Sneha', 1900)], status: 'delivered', createdOn: '2026-12-08T13:00:00', visit: { date: '2026-12-09', time: '2:00 PM', address: 'Villa 14, Aparna Hill Park, Gachibowli', area: 'Gachibowli' }, measurements: measured('Lakshmi Devi', 'Wed, 9 Dec · 2:15 PM', 'Sneha', SNEHA), advance: { on: '2026-12-09T14:30:00', method: 'PhonePe UPI' }, balance: { method: 'cash', on: '2026-12-13T18:10:00' }, deliveredOn: '2026-12-13T18:10:00', rating: 5, review: 'Beautiful gown, loved the finishing!' },
  { id: 'MB0987', phone: PRIYA, boutiqueId: 'ritu-designer-studio', items: [item('kurti-set', 'Kurthi Set', 'Priya', 1000)], status: 'delivered', createdOn: '2026-11-13T19:00:00', visit: { date: '2026-11-14', time: '4:00 PM', ...PRIYA_HOME }, measurements: CUSTOMER_MEASUREMENTS.MB0987, advance: { on: '2026-11-14T16:30:00', method: 'Google Pay' }, balance: { method: 'online', on: '2026-11-18T17:00:00' }, deliveredOn: '2026-11-18T17:05:00', rating: 5, review: 'Perfect fitting. Will book again!' },
  { id: 'MB0921', phone: PRIYA, boutiqueId: 'elegant-trends', items: [item('gown', 'Gown', 'Priya', 1800)], status: 'delivered', createdOn: '2026-10-27T10:00:00', visit: { date: '2026-10-28', time: '6:00 PM', ...PRIYA_HOME }, measurements: CUSTOMER_MEASUREMENTS.MB0921, advance: { on: '2026-10-28T18:20:00', method: 'PhonePe UPI' }, balance: { method: 'online', on: '2026-11-02T12:00:00' }, deliveredOn: '2026-11-02T12:05:00', rating: 4, review: 'Nice gown, delivery was a day late.' },
  { id: 'MB1015', phone: '9848123456', boutiqueId: 'lakshmi-tailors', items: [item('blouse', 'Blouse', 'Meena', 650)], status: 'cancelled', createdOn: '2026-12-10T09:00:00', visit: { date: '2026-12-11', time: '12:00 PM', address: 'H.No 10-3, Street 2, Kondapur', area: 'Kondapur' }, cancelReason: 'Customer cancelled before the visit', cancelledBy: 'customer' },
];

/** Customers the sample orders need besides the Phase 2 ones. */
export const ORDER_CUSTOMERS = [
  { name: 'Meena Kumari', phone: '9848123456', area: 'Kondapur', referralCode: 'MEENA100', line1: 'H.No 10-3, Street 2', pincode: '500084' },
  { name: 'Nikhila R', phone: '8790123456', area: 'Jubilee Hills', referralCode: 'NIKHILA100', line1: 'H.No 20-13, Street 12', pincode: '500033' },
  { name: 'Aishwarya L', phone: '8686234567', area: 'Tolichowki', referralCode: 'AISHWARYA100', line1: 'H.No 21-14, Street 13', pincode: '500008' },
  { name: 'Mounika D', phone: '8500345678', area: 'Film Nagar', referralCode: 'MOUNIKA100', line1: 'H.No 22-15, Street 14', pincode: '500096' },
  { name: 'Tejaswini K', phone: '8341456789', area: 'Kondapur', referralCode: 'TEJASWINI100', line1: 'H.No 23-16, Street 15', pincode: '500084' },
];

/** Statuses an order went through to reach `status` (for its timeline). */
export function pathTo(o: OrderSeed): OrderStatus[] {
  if (o.status === 'rejected' || o.status === 'cancelled') return ['request', o.status];
  const main = ORDER_STATUSES.slice(0, ORDER_STATUSES.indexOf('delivered') + 1);
  return main.slice(0, main.indexOf(o.status) + 1);
}

/** IST wall time "2026-12-17T16:40:00" → a Date. */
export const ist = (t: string) => new Date(`${t}+05:30`);

/** The order row (bill worked out with the contract, as the API does). */
export function orderRow(o: OrderSeed, customerId: string) {
  const items = o.items.map((it, i) => {
    const design = DESIGN[it.design ?? 'basic'];
    return {
      itemId: it.itemId,
      serviceId: SERVICE_OF[it.itemId] ?? it.itemId,
      name: it.name,
      person: it.person,
      designLevelId: it.design ?? 'basic',
      designName: design.name,
      designKind: design.kind,
      itemPrice: it.price,
      designCharge: 0,
      // A custom design is priced by the tailor at the visit.
      awaitingQuote: design.kind === 'quote' && !o.measurements,
      sortOrder: i,
    };
  });
  const s = APP_SETTINGS;
  const q = quoteOrder(
    { stitching: items.reduce((sum, i) => sum + i.itemPrice, 0), fastrack: !!o.fastrack, itemsLabel: itemsTitle(items) },
    { homeVisitFee: s.homeVisitFee, freeVisitFrom: s.freeVisitFrom, fastrackFee: s.fastrackFee, commissionPct: s.commissionPct, advancePct: s.advancePct },
  );
  return {
    items,
    data: {
      id: o.id,
      number: Number(o.id.slice(2)),
      customerId,
      boutiqueId: o.boutiqueId,
      status: o.status,
      fastrack: !!o.fastrack,
      visitDate: o.visit.date,
      visitTime: o.visit.time,
      visitAddress: o.visit.address,
      visitArea: o.visit.area,
      // Her address's pin (the middle of the area), so a live trip can be tried on a sample order.
      ...visitPinOf(o.visit.area),
      stitching: q.stitching,
      homeVisit: q.homeVisit,
      fastrackFee: q.fastrack,
      visitWaiver: q.visitWaiver,
      customerTotal: q.customerTotal,
      advance: q.advance,
      balance: q.balance,
      billFinal: !!o.measurements,
      // Sample orders are from before booking numbers were counted.
      bookingNo: null,
      commissionPct: s.commissionPct,
      commission: q.commission,
      partnerEarning: q.partnerEarning,
      measurements: o.measurements ?? undefined,
      advancePaidAt: o.advance ? ist(o.advance.on) : null,
      advanceMethod: o.advance?.method ?? null,
      balanceMethod: o.balance?.method ?? null,
      balancePaidAt: o.balance ? ist(o.balance.on) : null,
      handoverBy: o.agentId ? ('agent' as const) : o.status === 'outForDelivery' || o.status === 'delivered' ? ('self' as const) : null,
      deliveryAgentId: o.agentId ?? null,
      handoverAt: o.status === 'outForDelivery' || o.status === 'delivered' ? ist(o.deliveredOn ?? o.createdOn) : null,
      deliveredAt: o.deliveredOn ? ist(o.deliveredOn) : null,
      rating: o.rating ?? null,
      review: o.review ?? null,
      reviewedAt: o.rating && o.deliveredOn ? ist(o.deliveredOn) : null,
      cancelReason: o.cancelReason ?? null,
      cancelledBy: o.cancelledBy ?? null,
      createdAt: ist(o.createdOn),
    },
  };
}

/** Timeline times: the known moments (advance paid, delivered), otherwise a few hours after the step before. */
export function timeline(o: OrderSeed) {
  const known: Partial<Record<OrderStatus, string>> = { fabricCollected: o.advance?.on, delivered: o.deliveredOn };
  let at = ist(o.createdOn).getTime();
  return pathTo(o).map((status, i) => {
    const fixed = known[status] ? ist(known[status]!).getTime() : NaN;
    at = i === 0 ? at : Number.isNaN(fixed) ? at + 3 * 3600_000 : Math.max(at + 60_000, fixed);
    return { status, by: status === 'request' || status === 'cancelled' || status === 'delivered' || status === 'fabricCollected' ? ('customer' as const) : ('partner' as const), createdAt: new Date(at) };
  });
}

/** The middle of each sample area (the sample addresses use the same pins, see seed.ts). */
export const AREA_PINS: Record<string, { latitude: number; longitude: number }> = {
  'Jubilee Hills': { latitude: 17.4326, longitude: 78.4071 },
  Madhapur: { latitude: 17.4483, longitude: 78.3915 },
  Gachibowli: { latitude: 17.4401, longitude: 78.3489 },
  'Banjara Hills': { latitude: 17.4156, longitude: 78.4347 },
  'Film Nagar': { latitude: 17.414, longitude: 78.409 },
};

function visitPinOf(area: string | null | undefined) {
  const p = area ? AREA_PINS[area] : undefined;
  return p ? { visitLat: p.latitude, visitLng: p.longitude } : {};
}
