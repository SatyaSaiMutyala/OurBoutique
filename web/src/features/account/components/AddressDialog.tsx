import { useId, useRef, useState } from 'react';
import { Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, TextField } from '@mui/material';
import { Button } from '../../../components/common';
import { useSnackbar } from '../../../components/feedback';
import { GridContainer, GridItem } from '../../../components/layout';
import { ADDRESS_LABELS, PINCODE_PATTERN } from '../../../data/account';
import { brand, fonts } from '../../../theme/tokens';
import type { PlacePick } from '../../../contract';
import type { Address } from '../../../types/models';
import { AddressPinMap } from './AddressPinMap';

type Props = {
  address: Address;
  isNew: boolean;
  onClose: () => void;
  /** May save to the API: the button waits for it, so one tap saves once. */
  onSave: (address: Address) => void | Promise<unknown>;
};

/** Add / edit an address: the pin on the map (with the admin's maps key), label, flat & street, area, city, 6-digit pincode. */
export function AddressDialog({ address, isNew, onClose, onSave }: Props) {
  const titleId = useId();
  const { showError } = useSnackbar();
  const [draft, setDraft] = useState<Address>(address);
  const [saving, setSaving] = useState(false);
  const set = <K extends keyof Address>(key: K, value: Address[K]) => setDraft(d => ({ ...d, [key]: value }));
  // The street line the pin filled in: replaced by the next pick, unless she has typed her own.
  const pinnedLine = useRef<string | null>(null);
  const fromPin = (pick: PlacePick) =>
    setDraft(d => {
      const ownLine = d.line1.trim() !== '' && d.line1 !== pinnedLine.current;
      const line1 = ownLine || !pick.line1 ? d.line1 : pick.line1;
      if (!ownLine && pick.line1) pinnedLine.current = pick.line1;
      return { ...d, line1, area: pick.area || d.area, city: pick.city || d.city, pincode: /^\d{6}$/.test(pick.pincode) ? pick.pincode : d.pincode };
    });

  const save = async () => {
    if (saving) return;
    if (!draft.line1.trim()) return showError('Enter your flat / house number and street');
    if (!draft.area.trim()) return showError('Enter your area');
    if (!draft.city.trim()) return showError('Enter your city');
    if (!PINCODE_PATTERN.test(draft.pincode)) return showError('Enter a valid 6-digit pincode');
    setSaving(true);
    try {
      await onSave({ ...draft, line1: draft.line1.trim(), area: draft.area.trim(), city: draft.city.trim() });
    } finally {
      setSaving(false);
    }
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
          <GridItem size={12}>
            <AddressPinMap
              start={address.latitude != null && address.longitude != null ? { lat: address.latitude, lng: address.longitude } : null}
              onMove={p => setDraft(d => ({ ...d, latitude: p.lat, longitude: p.lng }))}
              onPick={fromPin}
              onError={showError}
            />
          </GridItem>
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
        <Button size="sm" onClick={() => void save()} disabled={saving}>
          Save address
        </Button>
      </DialogActions>
    </Dialog>
  );
}
