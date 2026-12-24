import { formatINR } from './format';

/** "Rs. 1,299" — selling price on product tiles (design uses "Rs." there and "₹" for the MRP). */
export const rs = (n: number) => `Rs. ${formatINR(n).slice(1)}`;
