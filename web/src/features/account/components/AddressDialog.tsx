import { useId, useState } from 'react';
import { Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, TextField } from '@mui/material';
import { Button } from '../../../components/common';
import { useSnackbar } from '../../../components/feedback';
import { GridContainer, GridItem } from '../../../components/layout';
import { ADDRESS_LABELS, PINCODE_PATTERN } from '../../../data/account';
import { brand, fonts } from '../../../theme/tokens';
import type { Address } from '../../../types/models';

type Props = {
  address: Address;
  isNew: boolean;
  onClose: () => void;
  onSave: (address: Address) => void;
};

/** Add / edit an address: label, flat & street, area, city, 6-digit pincode. */
export function AddressDialog({ address, isNew, onClose, onSave }: Props) {
  const titleId = useId();
  const { showError } = useSnackbar();
  const [draft, setDraft] = useState<Address>(address);
  const set = <K extends keyof Address>(key: K, value: Address[K]) => setDraft(d => ({ ...d, [key]: value }));

  const save = () => {
    if (!draft.line1.trim()) return showError('Enter your flat / house number and street');
    if (!draft.area.trim()) return showError('Enter your area');
    if (!draft.city.trim()) return showError('Enter your city');
    if (!PINCODE_PATTERN.test(draft.pincode)) return showError('Enter a valid 6-digit pincode');
    onSave({ ...draft, line1: draft.line1.trim(), area: draft.area.trim(), city: draft.city.trim() });
  };

  return (
    <Dialog
      open
      onClose={onClose}
      aria-labelledby={titleId}
      fullWidth
      maxWidth="sm"
      slotProps={{ paper: { sx: { borderRadius: '22px', m: { xs: 2, sm: 4 }, width: { xs: 'calc(100% - 32px)', sm: undefined } } } }}
    >
      <DialogTitle id={titleId} sx={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: 24, color: brand.heading }}>
        {isNew ? 'Add address' : `Edit ${address.label.toLowerCase()} address`}
      </DialogTitle>
      <DialogContent>
        <GridContainer spacing={2} sx={{ pt: 1 }}>
          <GridItem size={{ xs: 12, sm: 4 }}>
            <TextField
              select
              label="Save as"
              value={draft.label}
              onChange={e => set('label', e.target.value as Address['label'])}
              fullWidth
            >
              {ADDRESS_LABELS.map(l => (
                <MenuItem key={l} value={l}>
                  {l}
                </MenuItem>
              ))}
            </TextField>
          </GridItem>
          <GridItem size={{ xs: 12, sm: 8 }}>
            <TextField
              label="Flat / house no., street"
              value={draft.line1}
              onChange={e => set('line1', e.target.value)}
              fullWidth
              autoFocus={isNew}
            />
          </GridItem>
          <GridItem size={{ xs: 12, sm: 4 }}>
            <TextField label="Area" value={draft.area} onChange={e => set('area', e.target.value)} fullWidth />
          </GridItem>
          <GridItem size={{ xs: 6, sm: 4 }}>
            <TextField label="City" value={draft.city} onChange={e => set('city', e.target.value)} fullWidth />
          </GridItem>
          <GridItem size={{ xs: 6, sm: 4 }}>
            <TextField
              label="Pincode"
              value={draft.pincode}
              onChange={e => set('pincode', e.target.value.replace(/\D/g, '').slice(0, 6))}
              fullWidth
              slotProps={{ htmlInput: { inputMode: 'numeric', maxLength: 6 } }}
            />
          </GridItem>
        </GridContainer>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3, gap: 1, flexWrap: 'wrap' }}>
        <Button variant="outline" size="sm" onClick={onClose}>
          Cancel
        </Button>
        <Button size="sm" onClick={save}>
          Save address
        </Button>
      </DialogActions>
    </Dialog>
  );
}
