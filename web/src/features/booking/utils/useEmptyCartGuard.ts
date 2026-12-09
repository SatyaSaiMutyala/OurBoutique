import { useEffect, useRef } from 'react';
import { useSnackbar } from '../../../components/feedback';
import { useBooking } from '../../../store';

/**
 * Booking pages need at least one item in the cart. Returns true when the cart is empty
 * (the page should then render a <Navigate> back to the boutique) and shows the error once.
 */
export function useEmptyCartGuard(): boolean {
  const { summary } = useBooking();
  const { showError } = useSnackbar();
  const empty = summary.itemCount === 0;
  const shown = useRef(false);

  useEffect(() => {
    if (empty && !shown.current) {
      shown.current = true;
      showError('Add at least one item first');
    }
  }, [empty, showError]);

  return empty;
}
