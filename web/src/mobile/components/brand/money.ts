/** "Rs. 1,299" (design uses "Rs." for the selling price, "₹" for MRP). */
export const rs = (n: number) => `Rs. ${n.toLocaleString('en-IN')}`;
export const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

/** Steps of the tailoring flow (Tailoring list → design → appointment). */
export const TAILOR_STEPS = ['Select Tailor', 'Choose Design', 'Book Appointment'];
