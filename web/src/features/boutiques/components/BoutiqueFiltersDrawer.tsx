import { Box, Drawer } from '@mui/material';
import { Button } from '../../../components/common';
import { brand, colors } from '../../../theme/tokens';
import type { BoutiqueFilters } from '../hooks/useBoutiqueFilters';
import { BoutiqueFilterPanel } from './BoutiqueFilterPanel';

type Props = {
  open: boolean;
  onClose: () => void;
  filters: BoutiqueFilters;
  update: (patch: Partial<BoutiqueFilters>) => void;
  onClear: () => void;
  resultCount: number;
};

/** Phones/tablets (< md): the same filter panel as a bottom sheet. Filters apply live. */
export function BoutiqueFiltersDrawer({ open, onClose, filters, update, onClear, resultCount }: Props) {
  return (
    <Drawer
      anchor="bottom"
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          role: 'dialog',
          'aria-label': 'Filters',
          sx: { borderRadius: '24px 24px 0 0', maxHeight: '88vh', bgcolor: colors.white, color: colors.text },
        },
      }}
    >
      <Box aria-hidden sx={{ width: 44, height: 5, borderRadius: 3, bgcolor: colors.borderStrong, mx: 'auto', mt: 1.25 }} />
      <Box sx={{ flex: 1, overflowY: 'auto', px: 2.5 }}>
        <BoutiqueFilterPanel filters={filters} update={update} onClear={onClear} onClose={onClose} />
      </Box>
      <Box sx={{ p: '12px 20px 16px', borderTop: `1px solid ${brand.cardBorder}` }}>
        <Button fullWidth onClick={onClose}>
          {resultCount === 1 ? 'Show 1 boutique' : `Show ${resultCount} boutiques`}
        </Button>
      </Box>
    </Drawer>
  );
}
