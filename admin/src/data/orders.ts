import { CUSTOMER_MEASUREMENTS, MEASUREMENT_FIELDS } from '../contract';
import type { OrderItem, TailoringOrder } from '../types/models';

const item = (itemId: string, name: string, person: string, price: number, designId = 'basic', designName = 'Basic Design'): OrderItem => ({
  itemId,
  name,
  person,
  price,
  designId,
  designName,
});

const measured = (by: string, on: string, person: string, values: number[]) => ({ takenBy: by, takenOn: on, people: [{ person, values }] });
const SNEHA = [34, 28, 36, 13.5, 10, 15, 14, 6];
const KAMALA = [40, 34, 42, 15.5, 11, 17.5, 15, 7];
const ANITHA = [38, 34, 40, 15, 11, 17, 15, 7];
const DIVYA = [36, 30, 38, 14, 10, 16, 14, 6];
void MEASUREMENT_FIELDS;

const PRIYA_HOME = 'Flat 302, Pearl Plaza, Road No. 36, Jubilee Hills';

/**
 * Tailoring orders — same ids, people, boutiques and items as the apps' sample orders
 * (contract fixtures), one at every stage, plus newer bookings from other customers.
 */
export const seedOrders: TailoringOrder[] = [
  {
    id: 'MB1044', customerId: 'c-tejaswini', customerName: 'Tejaswini K', boutiqueId: 'manju-fashion-hub',
    items: [item('saree-blouse', 'Saree Blouse', 'Tejaswini', 650)], fastrack: false, status: 'request', createdOn: '2026-12-24T09:40:00',
    visit: { date: '2026-12-26', time: '12:00 PM', code: 'TV1044', address: 'H.No 23-16, Street 15, Kondapur' },
  },
  {
    id: 'MB1043', customerId: 'c-mounika', customerName: 'Mounika D', boutiqueId: 'trendy-stitches',
    items: [item('anarkali', 'Anarkali Kurthi', 'Mounika', 2100, 'heavy', 'Heavy Design')], fastrack: true, status: 'accepted', createdOn: '2026-12-23T18:20:00',
    visit: { date: '2026-12-25', time: '6:00 PM', code: 'TV1043', address: 'H.No 22-15, Street 14, Film Nagar' },
  },
  {
    id: 'MB1042', customerId: 'c-aishwarya', customerName: 'Aishwarya L', boutiqueId: 'elegant-trends',
    items: [item('lehenga', 'Lehenga Choli', 'Aishwarya', 2000, 'custom', 'Custom / Bridal Design')], fastrack: false, status: 'request', createdOn: '2026-12-23T11:05:00',
    visit: { date: '2026-12-27', time: '4:00 PM', code: 'TV1042', address: 'H.No 21-14, Street 13, Tolichowki' },
  },
  {
    id: 'MB1041', customerId: 'c-nikhila', customerName: 'Nikhila R', boutiqueId: 'sri-vani',
    items: [item('blouse', 'Blouse', 'Nikhila', 900, 'medium', 'Medium Design'), item('blouse', 'Blouse', 'Amma', 700)], fastrack: false, status: 'rejected', createdOn: '2026-12-21T10:30:00',
    visit: { date: '2026-12-22', time: '10:00 AM', code: 'TV1041', address: 'H.No 20-13, Street 12, Jubilee Hills' }, cancelReason: 'Boutique was fully booked',
  },
  {
    id: 'MB1035', customerId: 'c-anitha', customerName: 'Anitha R', boutiqueId: 'sri-vani',
    items: [item('kurti-set', 'Kurthi Set', 'Anitha', 1000)], fastrack: false, status: 'request', createdOn: '2026-12-24T08:55:00',
    visit: { date: '2026-12-25', time: '11:00 AM', code: 'TV1035', address: 'H.No 8-2-293, Road No. 12, Banjara Hills' },
  },
  {
    id: 'MB1024', customerId: 'c-priya', customerName: 'Priya Sharma', boutiqueId: 'sri-vani',
    items: [item('blouse', 'Blouse', 'Priya', 700), item('blouse', 'Blouse', 'Amma', 700)], fastrack: false, status: 'outForDelivery', createdOn: '2026-12-17T09:30:00',
    visit: { date: '2026-12-17', time: '4:00 PM', code: 'TV1024', address: PRIYA_HOME },
    measurements: CUSTOMER_MEASUREMENTS.MB1024, advancePaidOn: '2026-12-17T16:40:00', advanceMethod: 'PhonePe UPI', deliveryAgentId: 'ag-ramesh',
  },
  {
    id: 'MB1039', customerId: 'c-priya', customerName: 'Priya Sharma', boutiqueId: 'trendy-stitches',
    items: [item('anarkali', 'Anarkali Kurthi', 'Priya', 1500)], fastrack: false, status: 'awaitingPayment', createdOn: '2026-12-20T20:15:00',
    visit: { date: '2026-12-22', time: '6:00 PM', code: 'TV1039', address: PRIYA_HOME }, measurements: CUSTOMER_MEASUREMENTS.MB1039,
  },
  {
    id: 'MB1031', customerId: 'c-priya', customerName: 'Priya Sharma', boutiqueId: 'manju-fashion-hub',
    items: [item('lehenga', 'Lehenga Choli', 'Priya', 2000)], fastrack: false, status: 'accepted', createdOn: '2026-12-21T11:10:00',
    visit: { date: '2026-12-26', time: '6:00 PM', code: 'TV1031', address: PRIYA_HOME },
  },
  {
    id: 'MB1033', customerId: 'c-sneha', customerName: 'Sneha Reddy', boutiqueId: 'sri-vani',
    items: [item('gown', 'Gown', 'Sneha', 1800)], fastrack: false, status: 'awaitingPayment', createdOn: '2026-12-22T08:10:00',
    visit: { date: '2026-12-24', time: '10:00 AM', code: 'TV1033', address: 'Villa 14, Aparna Hill Park, Gachibowli' },
    measurements: measured('Lakshmi Devi', 'Thu, 24 Dec · 10:40 AM', 'Sneha', SNEHA),
  },
  {
    id: 'MB1032', customerId: 'c-sneha', customerName: 'Sneha Reddy', boutiqueId: 'sri-vani',
    items: [item('lehenga', 'Lehenga Choli', 'Sneha', 2000)], fastrack: true, status: 'stitching', createdOn: '2026-12-19T15:00:00',
    visit: { date: '2026-12-20', time: '4:00 PM', code: 'TV1032', address: 'Villa 14, Aparna Hill Park, Gachibowli' },
    measurements: measured('Lakshmi Devi', 'Sun, 20 Dec · 4:20 PM', 'Sneha', SNEHA), advancePaidOn: '2026-12-20T16:32:00', advanceMethod: 'Google Pay',
  },
  {
    id: 'MB1027', customerId: 'c-kamala', customerName: 'Kamala Rao', boutiqueId: 'sri-vani',
    items: [item('blouse', 'Blouse', 'Kamala', 700)], fastrack: false, status: 'cutting', createdOn: '2026-12-18T12:00:00',
    visit: { date: '2026-12-19', time: '2:00 PM', code: 'TV1027', address: 'Plot 22, Road No. 5, Film Nagar' },
    measurements: measured('Lakshmi Devi', 'Sat, 19 Dec · 2:20 PM', 'Kamala', KAMALA), advancePaidOn: '2026-12-19T14:40:00', advanceMethod: 'PhonePe UPI',
  },
  {
    id: 'MB1019', customerId: 'c-anitha', customerName: 'Anitha R', boutiqueId: 'sri-vani',
    items: [item('kurti-set', 'Kurthi Set', 'Anitha', 1700, 'custom', 'Custom / Bridal Design')], fastrack: false, status: 'qualityCheck', createdOn: '2026-12-15T10:00:00',
    visit: { date: '2026-12-16', time: '12:00 PM', code: 'TV1019', address: 'H.No 8-2-293, Road No. 12, Banjara Hills' },
    measurements: measured('Lakshmi Devi', 'Wed, 16 Dec · 12:20 PM', 'Anitha', ANITHA), advancePaidOn: '2026-12-16T12:35:00', advanceMethod: 'Card',
  },
  {
    id: 'MB1028', customerId: 'c-kamala', customerName: 'Kamala Rao', boutiqueId: 'sri-vani',
    items: [item('saree-blouse', 'Saree Blouse', 'Kamala', 700)], fastrack: false, status: 'ready', createdOn: '2026-12-16T09:00:00',
    visit: { date: '2026-12-17', time: '10:00 AM', code: 'TV1028', address: 'Plot 22, Road No. 5, Film Nagar' },
    measurements: measured('Lakshmi Devi', 'Thu, 17 Dec · 10:30 AM', 'Kamala', KAMALA), advancePaidOn: '2026-12-17T10:45:00', advanceMethod: 'PhonePe UPI',
  },
  {
    id: 'MB1022', customerId: 'c-divya', customerName: 'Divya K', boutiqueId: 'sri-vani',
    items: [item('straight-kurthi', 'Straight Kurthi', 'Divya', 900)], fastrack: false, status: 'ready', createdOn: '2026-12-14T17:30:00',
    visit: { date: '2026-12-15', time: '6:00 PM', code: 'TV1022', address: 'H.No 8-2-684, Road No. 45, Jubilee Hills' },
    measurements: measured('Lakshmi Devi', 'Tue, 15 Dec · 6:20 PM', 'Divya', DIVYA), advancePaidOn: '2026-12-15T18:31:00', advanceMethod: 'Google Pay',
  },
  {
    id: 'MB1011', customerId: 'c-sneha', customerName: 'Sneha Reddy', boutiqueId: 'sri-vani',
    items: [item('gown', 'Gown', 'Sneha', 1900)], fastrack: false, status: 'delivered', createdOn: '2026-12-08T13:00:00',
    visit: { date: '2026-12-09', time: '2:00 PM', code: 'TV1011', address: 'Villa 14, Aparna Hill Park, Gachibowli' },
    measurements: measured('Lakshmi Devi', 'Wed, 9 Dec · 2:15 PM', 'Sneha', SNEHA), advancePaidOn: '2026-12-09T14:30:00', advanceMethod: 'PhonePe UPI',
    balance: { method: 'cash', paidOn: '2026-12-13T18:10:00' }, deliveredOn: '2026-12-13T18:10:00', rating: 5,
  },
  {
    id: 'MB0987', customerId: 'c-priya', customerName: 'Priya Sharma', boutiqueId: 'ritu-designer-studio',
    items: [item('kurti-set', 'Kurthi Set', 'Priya', 1000)], fastrack: false, status: 'delivered', createdOn: '2026-11-13T19:00:00',
    visit: { date: '2026-11-14', time: '4:00 PM', code: 'TV0987', address: PRIYA_HOME }, measurements: CUSTOMER_MEASUREMENTS.MB0987,
    advancePaidOn: '2026-11-14T16:30:00', advanceMethod: 'Google Pay', balance: { method: 'online', paidOn: '2026-11-18T17:00:00' }, deliveredOn: '2026-11-18T17:05:00', rating: 5,
  },
  {
    id: 'MB0921', customerId: 'c-priya', customerName: 'Priya Sharma', boutiqueId: 'elegant-trends',
    items: [item('gown', 'Gown', 'Priya', 1800)], fastrack: false, status: 'delivered', createdOn: '2026-10-27T10:00:00',
    visit: { date: '2026-10-28', time: '6:00 PM', code: 'TV0921', address: PRIYA_HOME }, measurements: CUSTOMER_MEASUREMENTS.MB0921,
    advancePaidOn: '2026-10-28T18:20:00', advanceMethod: 'PhonePe UPI', balance: { method: 'online', paidOn: '2026-11-02T12:00:00' }, deliveredOn: '2026-11-02T12:05:00', rating: 4,
  },
  {
    id: 'MB1015', customerId: 'c-meena', customerName: 'Meena Kumari', boutiqueId: 'lakshmi-tailors',
    items: [item('blouse', 'Blouse', 'Meena', 650)], fastrack: false, status: 'cancelled', createdOn: '2026-12-10T09:00:00',
    visit: { date: '2026-12-11', time: '12:00 PM', code: 'TV1015', address: 'H.No 10-3, Street 2, Kondapur' }, cancelReason: 'Customer cancelled before the visit',
  },
];
