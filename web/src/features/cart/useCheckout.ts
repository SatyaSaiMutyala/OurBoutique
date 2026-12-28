import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useSnackbar } from '../../components/feedback';
import { paths } from '../../constants/routes';
import { PAYMENT_METHODS } from '../../data/payments';
import { findProduct, SIZES, type CartLine, type Size } from '../../data/shop';
import { itemsFor, useAddresses, useCart, useShopOrders } from '../../store';
import type { Address } from '../../types/models';

/** `/checkout?buy=<productId>&size=M&qty=1` — "Buy Now": check out just this dress, the bag is left alone. */
export const buyNowPath = (productId: string, size: Size, qty = 1) =>
  `${paths.checkout}?buy=${encodeURIComponent(productId)}&size=${size}&qty=${qty}`;

function parseBuyNow(params: URLSearchParams): CartLine[] | null {
  const productId = params.get('buy');
  if (!productId) return null;
  const product = findProduct(productId);
  const size = SIZES.find(s => s === params.get('size'));
  const qty = Math.min(10, Math.max(1, Math.floor(Number(params.get('qty')) || 1)));
  if (!product || !size || !product.sizes.includes(size)) return [];
  return [{ productId, size, qty }];
}

/**
 * Shared checkout behaviour (desktop page + phone screen): bag or Buy Now items, saved addresses
 * (from My Account, with "Add new address" adding to that same list), payment method and Pay.
 */
export function useCheckout() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { showError, showSuccess } = useSnackbar();
  /** While the payment is going on (the Pay button waits). */
  const [paying, setPaying] = useState(false);
  const cart = useCart();
  const { placeOrder } = useShopOrders();
  const { addresses, save } = useAddresses();

  const buyNowLines = useMemo(() => parseBuyNow(params), [params]);
  const isBuyNow = buyNowLines !== null;
  const items = useMemo(() => (buyNowLines ? itemsFor(buyNowLines) : cart.items), [buyNowLines, cart.items]);
  const count = items.reduce((s, i) => s + i.qty, 0);
  const total = items.reduce((s, i) => s + i.lineTotal, 0);
  const mrpTotal = items.reduce((s, i) => s + i.lineMrp, 0);

  const [addressId, setAddressId] = useState(() => (addresses.find(a => a.isDefault) ?? addresses[0])?.id ?? '');
  const [methodId, setMethodId] = useState<string>(PAYMENT_METHODS[0]?.id ?? '');
  /** Set when paying, so the emptied bag doesn't bounce to /cart before the order page shows. */
  const [placedId, setPlacedId] = useState<string | null>(null);
  const [addingAddress, setAddingAddress] = useState(false);

  const saveAddress = async (a: Address) => {
    const saved = await save(a, true);
    if (!saved) return;
    setAddressId(saved.id);
    setAddingAddress(false);
    showSuccess('Address added');
  };

  /** The server prices the order and opens the checkout; once the payment is checked she sees the order. */
  const pay = async () => {
    if (paying) return;
    const address = addresses.find(a => a.id === addressId);
    const method = PAYMENT_METHODS.find(m => m.id === methodId);
    if (!address) return showError('Select a delivery address');
    if (!method) return showError('Select a payment method');
    if (!items.length) return showError(isBuyNow ? 'This dress is no longer available' : 'Your bag is empty');
    setPaying(true);
    const order = await placeOrder(address.id, method.label, buyNowLines ?? undefined);
    setPaying(false);
    if (!order) return;
    setPlacedId(order.id);
    navigate(paths.shopOrder(order.id), { replace: true });
  };

  /** Where "Back" / "Edit" go: the product for Buy Now, else the bag. */
  const backTo = isBuyNow && items[0] ? paths.product(items[0].product.id) : paths.cart;

  return {
    items,
    count,
    total,
    mrpTotal,
    savings: mrpTotal - total,
    isBuyNow,
    backTo,
    addresses,
    addressId,
    setAddressId,
    methodId,
    setMethodId,
    placedId,
    addingAddress,
    openAddAddress: () => setAddingAddress(true),
    closeAddAddress: () => setAddingAddress(false),
    saveAddress,
    pay,
    paying,
  };
}
