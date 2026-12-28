import { Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import { useId, useState } from 'react';
import { rs } from '../../../components/brand';
import { Button } from '../../../components/common';
import type { ShopOrder } from '../../../data/shop';
import { useShopOrders } from '../../../store';
import { brand, colors, fonts } from '../../../theme/tokens';

/**
 * "Cancel order" (outline) + confirm dialog. Only while no boutique has packed its part: the
 * payment is refunded in full (the snackbar says how much; a refusal shows the server's sentence).
 */
export function CancelShopOrderButton({ order }: { order: ShopOrder }) {
  const { cancelOrder } = useShopOrders();
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const textId = useId();

  if (!order.canCancel) return null;

  const confirm = async () => {
    setOpen(false);
    await cancelOrder(order.id);
  };

  return (
    <>
      <Button variant="outline" size="md" startIcon="close" onClick={() => setOpen(true)}>
        Cancel order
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
          Cancel this order?
        </DialogTitle>
        <DialogContent id={textId} sx={{ fontSize: 15, color: colors.textBody }}>
          {`The boutique hasn’t packed it yet. Your ${rs(order.total)} is refunded in full.`}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, gap: 1, flexWrap: 'wrap' }}>
          <Button variant="outline" size="sm" onClick={() => setOpen(false)}>
            Keep order
          </Button>
          <Button size="sm" onClick={confirm}>
            Cancel order
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
