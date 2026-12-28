import { useCallback, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { paths } from '../../../constants/routes';
import { useBooking } from '../../../store';

/** Confirm-booking action: spinner while the booking is sent → order confirmed page (stays on the page if it failed). */
export function useConfirmBooking() {
  const { confirmBooking } = useBooking();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const sending = useRef(false);

  const confirm = useCallback(async () => {
    if (sending.current) return;
    sending.current = true;
    setConfirming(true);
    const order = await confirmBooking();
    sending.current = false;
    if (order) navigate(paths.orderConfirmed(order.id), { replace: true });
    else setConfirming(false);
  }, [confirmBooking, navigate]);

  return { confirming, confirm };
}
