import { Linking } from 'react-native';
import type { Order } from '../types/models';

/** WhatsApp chat with the order's tailor, with the order already mentioned (same text as the website). */
export const orderChatUrl = (order: Pick<Order, 'id' | 'item' | 'tailor'>) =>
  `https://wa.me/${order.tailor.phone.replace(/\D/g, '')}?text=${encodeURIComponent(
    `Hi ${order.tailor.name.split(' ')[0]}, this is about my order #${order.id} (${order.item}).`,
  )}`;

/** Opens a link in another app; `onError` runs when nothing can handle it (show the snackbar there). */
export const openLink = (url: string, onError: () => void) => {
  Linking.openURL(url).catch(onError);
};
