import { UPI_ID_PATTERN, type PaymentMethod } from '../../../data/payments';

/** What the customer entered for the selected method. */
export type PaymentDetails = {
  upiId: string;
  cvv: string;
  bank: string;
};

export const isValidUpiId = (value: string) => UPI_ID_PATTERN.test(value.trim());

/** Returns a message for the snackbar, or null when the method is ready to pay. */
export function paymentDetailsError(method: PaymentMethod, details: PaymentDetails): string | null {
  switch (method.kind) {
    case 'upi':
      return isValidUpiId(details.upiId) ? null : 'Enter a valid UPI ID, e.g. name@bank';
    case 'card':
      return /^\d{3}$/.test(details.cvv) ? null : 'Enter the 3-digit CVV on the back of your card';
    case 'netbanking':
      return details.bank ? null : 'Choose your bank to continue';
  }
}
