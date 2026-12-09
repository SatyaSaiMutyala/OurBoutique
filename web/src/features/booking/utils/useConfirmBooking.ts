import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { paths } from '../../../constants/routes';
import { useBooking } from '../../../store';

/** Short "Confirming…" pause before the booking is created (feels like a request). */
const CONFIRM_DELAY_MS = 900;

/** Confirm-booking action: spinner state → confirmBooking() → order confirmed page. */
export function useConfirmBooking() {
  const { confirmBooking } = useBooking();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const confirm = useCallback(() => {
    if (timer.current !== undefined) return;
    setConfirming(true);
    timer.current = window.setTimeout(() => {
      const order = confirmBooking();
      navigate(paths.orderConfirmed(order.id), { replace: true });
    }, CONFIRM_DELAY_MS);
  }, [confirmBooking, navigate]);

  return { confirming, confirm };
}
