/** react-native-razorpay 3 ships no types: the part this app uses. */
declare module 'react-native-razorpay' {
  export type CheckoutOptions = {
    key: string;
    amount: number | string;
    currency?: string;
    name?: string;
    description?: string;
    image?: string;
    order_id?: string;
    prefill?: { name?: string; email?: string; contact?: string; method?: string };
    notes?: Record<string, string>;
    theme?: { color?: string; hide_topbar?: boolean };
  };
  const RazorpayCheckout: {
    /** Resolves Razorpay's success data; rejects with { code, description } when it fails or is closed. */
    open(options: CheckoutOptions): Promise<unknown>;
  };
  export default RazorpayCheckout;
}
