import { CATALOG, dressPrice } from '../contract';
import type { Dress, DressOrder } from '../types/models';
import { PRODUCT_PHOTOS } from './images';

/** The shop catalogue of the apps (contract CATALOG). */
export const seedDresses: Dress[] = CATALOG.map((p, i) => ({
  id: p.id,
  name: p.name,
  boutiqueId: p.boutiqueId,
  categoryId: p.categoryId,
  vendorPrice: p.vendorPrice,
  mrp: p.mrp,
  stock: [12, 8, 4, 10, 15, 6, 0, 5, 9, 3][i] ?? 5,
  sizes: p.sizes,
  fabric: p.fabric,
  description: p.description,
  photo: PRODUCT_PHOTOS[p.photoKeys[0]!],
  status: i === 8 ? 'hidden' : 'live',
  addedOn: `2026-${String(9 + (i % 3)).padStart(2, '0')}-${String(3 + i * 2).padStart(2, '0')}T11:00:00`,
}));

const d = (id: string) => seedDresses.find(x => x.id === id)!;
const line = (id: string, size: 'S' | 'M' | 'L' | 'XL', qty = 1) => {
  const dress = d(id);
  return { dressId: id, name: dress.name, boutiqueId: dress.boutiqueId, size, qty, vendorPrice: dress.vendorPrice, price: dressPrice(dress.vendorPrice, dress.boutiqueId === 'lakshmi-tailors' ? 12 : 15) };
};

export const seedDressOrders: DressOrder[] = [
  { id: 'SO2042', customerId: 'c-keerthi', customerName: 'Keerthi V', address: 'H.No 16-9, Street 8, Gachibowli', lines: [line('maroon-embroidered-lehenga', 'M')], paidWith: 'Card', placedOn: '2026-12-24T10:12:00', status: 'placed' },
  { id: 'SO2040', customerId: 'c-ramya', customerName: 'Ramya T', address: 'H.No 17-10, Street 9, Begumpet', lines: [line('blue-flared-western', 'S'), line('royal-blue-skater', 'M')], paidWith: 'Google Pay', placedOn: '2026-12-23T17:45:00', status: 'packed' },
  { id: 'SO2039', customerId: 'c-sneha', customerName: 'Sneha Reddy', address: 'Villa 14, Aparna Hill Park, Gachibowli', lines: [line('navy-off-shoulder-gown', 'M')], paidWith: 'PhonePe UPI', placedOn: '2026-12-22T13:20:00', status: 'shipped', agentId: 'ag-imran' },
  { id: 'SO2038', customerId: 'c-priya', customerName: 'Priya Sharma', address: 'Flat 302, Pearl Plaza, Road No. 36, Jubilee Hills', lines: [line('green-embroidered-salwar', 'M'), line('floral-print-kurti', 'M')], paidWith: 'PhonePe UPI', placedOn: '2026-11-22T18:40:00', status: 'delivered', agentId: 'ag-ramesh', deliveredOn: '2026-11-25T14:00:00' },
  { id: 'SO2036', customerId: 'c-sneha', customerName: 'Sneha Reddy', address: 'Villa 14, Aparna Hill Park, Gachibowli', lines: [line('pink-embroidered-kurti', 'M')], paidWith: 'PhonePe UPI', placedOn: '2026-12-24T09:10:00', status: 'placed' },
  { id: 'SO2021', customerId: 'c-divya', customerName: 'Divya K', address: 'H.No 8-2-684, Road No. 45, Jubilee Hills', lines: [line('black-embroidered-kurti', 'L')], paidWith: 'Google Pay', placedOn: '2026-12-02T16:00:00', status: 'delivered', agentId: 'ag-suresh', deliveredOn: '2026-12-05T12:30:00' },
];
