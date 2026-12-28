import { ADVANCE_PCT } from '../../../contract';
import { formatINR } from '../../../utils/format';
import { billTotal } from '../../../utils/pricing';
import type { Boutique, Order } from '../../../types/models';

/** Plain-text booking receipt (nothing is paid at booking — amount due now is ₹0). */
export function buildReceipt(order: Order, boutique: Boutique | undefined): string {
  const total = billTotal(order.bill, (order.discount?.amount ?? 0) + (order.rewards ?? 0));
  const lines = [
    'MY STYLE BOUTIQUE — BOOKING RECEIPT',
    '====================================',
    `Order:        #${order.id}`,
    `Booked on:    ${order.bookedOn}`,
    `Boutique:     ${boutique?.name ?? order.boutiqueId}${boutique ? `, ${boutique.address}` : ''}`,
    `Tailor:       ${order.tailor.name}`,
    '',
    `Items:        ${order.item}`,
    `For:          ${order.people}`,
    `Design:       ${order.design}`,
    `Speed:        ${order.speed === 'fastrack' ? 'Fastrack (24 working hours)' : 'Standard (3–4 days)'}`,
    '',
    `Home visit:   ${order.visit.date} at ${order.visit.time}`,
    `Address:      ${order.visit.address}`,
    `Visit code:   ${order.visit.code} (share only with your tailor)`,
    '',
    'ESTIMATE',
    '------------------------------------',
    ...order.bill.map(l => `${l.label.padEnd(24)}${formatINR(l.amount)}`),
    ...(order.discount ? [`${`Coupon ${order.discount.code}`.padEnd(24)}-${formatINR(order.discount.amount)}`] : []),
    ...(order.rewards ? [`${'Rewards'.padEnd(24)}-${formatINR(order.rewards)}`] : []),
    `${'Estimated total'.padEnd(24)}${formatINR(total)}`,
    '',
    'Amount due now: ₹0 (free booking)',
    `You pay ${ADVANCE_PCT}% of the final bill after the tailor measures you at home, and the rest at delivery.`,
  ];
  return `${lines.join('\n')}\n`;
}

/** Saves text as a file via a temporary <a download>. */
export function downloadTextFile(fileName: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
