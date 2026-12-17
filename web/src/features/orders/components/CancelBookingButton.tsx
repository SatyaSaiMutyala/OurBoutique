import { Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import { useId, useState } from 'react';
import { Button } from '../../../components/common';
import { useSnackbar } from '../../../components/feedback';
import { canCustomerCancel } from '../../../contract';
import { useOrders } from '../../../store';
import { brand, colors, fonts } from '../../../theme/tokens';
import type { Order } from '../../../types/models';

/**
 * "Cancel booking" (outline) + confirm dialog. Only rendered while the contract allows a free
 * customer cancellation (requested / accepted — nothing has been charged yet).
 */
export function CancelBookingButton({ order }: { order: Order }) {
  const { cancelOrder } = useOrders();
  const { showError, showSuccess } = useSnackbar();
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const textId = useId();

  if (!canCustomerCancel(order.status)) return null;

  const confirm = () => {
    setOpen(false);
    if (cancelOrder(order.id)) showSuccess('Booking cancelled');
    else showError('This booking can no longer be cancelled — the tailor has already taken measurements.');
  };

  return (
    <>
      <Button variant="outline" size="md" startIcon="close" fullWidth onClick={() => setOpen(true)}>
        Cancel booking
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        aria-labelledby={titleId}
        aria-describedby={textId}
        fullWidth
        maxWidth="xs"
        slotProps={{ paper: { sx: { borderRadius: '18px', m: { xs: 2, sm: 4 }, width: { xs: 'calc(100% - 32px)', sm: undefined } } } }}
      >
        <DialogTitle id={titleId} sx={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: 22, color: brand.heading }}>
          Cancel this booking?
        </DialogTitle>
        <DialogContent id={textId} sx={{ fontSize: 15, color: colors.textBody }}>
          It’s free — nothing has been charged.
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, gap: 1, flexWrap: 'wrap' }}>
          <Button variant="outline" size="sm" onClick={() => setOpen(false)}>
            Keep booking
          </Button>
          <Button size="sm" onClick={confirm}>
            Cancel booking
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
