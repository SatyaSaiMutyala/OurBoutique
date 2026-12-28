/**
 * The trip token of each open trip, in memory only: it lets the Android background service send this
 * one trip's location (POST /api/trips/location) and nothing else, for at most the trip's 6 hours.
 * Lost when the app closes; TripBroadcaster then asks the server for it again.
 */
const tokens = new Map<string, string>();

export const rememberTripToken = (orderId: string, token: string) => {
  tokens.set(orderId, token);
};

export const tripTokenFor = (orderId: string) => tokens.get(orderId) ?? null;

export const forgetTripToken = (orderId: string) => {
  tokens.delete(orderId);
};
