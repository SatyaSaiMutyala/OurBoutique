/** Chat / call / share helpers (no backend chat yet: chats open WhatsApp). */

/** Indian mobile or landline → digits with the 91 country code ("9848012345" → "919848012345"). */
const withCountryCode = (phone: string) => {
  const digits = phone.replace(/\D/g, '');
  return digits.length === 10 ? `91${digits}` : digits;
};

/** `tel:` link ("9848012345" → "tel:+919848012345"). */
export const telHref = (phone: string) => `tel:+${withCountryCode(phone)}`;

/** WhatsApp chat link with an optional pre-filled message. */
export const whatsappHref = (phone: string, text?: string) =>
  `https://wa.me/${withCountryCode(phone)}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

/** Opens a link in a new tab (WhatsApp chats). */
export function openInNewTab(url: string) {
  window.open(url, '_blank', 'noopener,noreferrer');
}

type ShareOptions = {
  title?: string;
  text?: string;
  url?: string;
  /** Called after the fallback copied the link / text to the clipboard. */
  onCopied: () => void;
  onError: (message: string) => void;
};

/** Native share sheet when the browser has one, else copies the link (or text) to the clipboard. */
export async function shareOrCopy({ title, text, url, onCopied, onError }: ShareOptions) {
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text, url });
    } catch (e) {
      if ((e as { name?: string })?.name !== 'AbortError') onError('Could not open the share sheet');
    }
    return;
  }
  const copyText = url ?? text ?? '';
  if (!navigator.clipboard?.writeText) {
    onError('Sharing isn’t supported in this browser');
    return;
  }
  try {
    await navigator.clipboard.writeText(copyText);
    onCopied();
  } catch {
    onError('Couldn’t copy the link — please try again');
  }
}

/** WhatsApp chat with the order's tailor / boutique, pre-filled with the order number. */
export const orderChatHref = (order: { id: string; item: string; tailor: { name: string; phone: string } }) =>
  whatsappHref(order.tailor.phone, `Hi ${order.tailor.name.split(' ')[0]}, this is about my order #${order.id} (${order.item}).`);
