import type { Payment, Withdrawal } from '../types/models';
import { dressOrderTotal, paidOnline, quoteOf } from '../utils/orders';
import { seedDressOrders } from './dresses';
import { seedOrders } from './orders';

/** Payments that happened in the sample orders (advances, balances, dress orders). */
export const seedPayments: Payment[] = [
  ...seedOrders.flatMap(o => {
    const q = quoteOf(o);
    const list: Payment[] = [];
    if (o.advancePaidOn && paidOnline(o) > 0)
      list.push({ id: `P-${o.id}-A`, orderId: o.id, customerName: o.customerName, kind: 'advance', method: o.advanceMethod ?? 'UPI', amount: q.advance, on: o.advancePaidOn, cash: false });
    if (o.balance?.paidOn)
      list.push({
        id: `P-${o.id}-B`,
        orderId: o.id,
        customerName: o.customerName,
        kind: 'balance',
        method: o.balance.method === 'cash' ? 'Cash at delivery' : 'PhonePe UPI',
        amount: q.balance,
        on: o.balance.paidOn,
        cash: o.balance.method === 'cash',
      });
    return list;
  }),
  ...seedDressOrders.map(
    (o): Payment => ({ id: `P-${o.id}`, orderId: o.id, customerName: o.customerName, kind: 'dress', method: o.paidWith, amount: dressOrderTotal(o), on: o.placedOn, cash: false }),
  ),
].sort((a, b) => b.on.localeCompare(a.on));

export const seedWithdrawals: Withdrawal[] = [
  { id: 'W-3108', boutiqueId: 'manju-fashion-hub', amount: 5000, requestedOn: '2026-12-24T08:30:00', status: 'requested' },
  { id: 'W-3107', boutiqueId: 'ritu-designer-studio', amount: 6200, requestedOn: '2026-12-23T19:00:00', status: 'requested' },
  { id: 'W-3106', boutiqueId: 'sri-vani', amount: 9850, requestedOn: '2026-12-21T10:00:00', status: 'paid', reference: 'UTR 4021 7788 1123' },
  { id: 'W-3105', boutiqueId: 'manju-fashion-hub', amount: 3000, requestedOn: '2026-12-21T09:15:00', status: 'paid', reference: 'UTR 4021 7788 1098' },
  { id: 'W-3104', boutiqueId: 'manju-fashion-hub', amount: 2500, requestedOn: '2026-12-22T11:40:00', status: 'paid', reference: 'UTR 4022 1290 0456' },
  { id: 'W-3101', boutiqueId: 'elegant-trends', amount: 4100, requestedOn: '2026-12-14T12:00:00', status: 'paid', reference: 'UTR 4014 5521 7765' },
  { id: 'W-3099', boutiqueId: 'trendy-stitches', amount: 2000, requestedOn: '2026-12-12T15:20:00', status: 'rejected', reference: 'Bank details did not match' },
];
