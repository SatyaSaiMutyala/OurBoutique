import { useState, type FormEvent } from 'react';
import { Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, TextField } from '@mui/material';
import { Button } from '../../../components/common';
import { useSnackbar } from '../../../components/feedback';
import { SIZE_PRESETS, SIZE_PRESET_VALUES, type SizePreset } from '../../../data/user';
import { useBooking } from '../../../store';
import { colors, fonts } from '../../../theme/tokens';
import { shortName } from '../utils/measurements';
import { ChoiceChip } from './ChoiceChip';

const RELATIONS = ['Mother', 'Sister', 'Daughter', 'Friend', 'Other'] as const;
type Relation = (typeof RELATIONS)[number];

const MAX_NAME = 30;

type Props = { open: boolean; onClose: () => void };

/** "Add person" — name, relation and a starting size; measurements can be fine-tuned after. */
export function AddPersonDialog({ open, onClose }: Props) {
  const { draft, summary, addPerson } = useBooking();
  const { showError, showSuccess } = useSnackbar();
  const [name, setName] = useState('');
  const [relation, setRelation] = useState<Relation>('Mother');
  const [size, setSize] = useState<SizePreset>('M');

  const reset = () => {
    setName('');
    setRelation('Mother');
    setSize('M');
  };

  const close = () => {
    reset();
    onClose();
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return showError('Enter the person’s name');
    if (trimmed.length > MAX_NAME) return showError(`Name can be at most ${MAX_NAME} characters`);
    if (draft.people.some(p => shortName(p.name).toLowerCase() === trimmed.toLowerCase())) {
      return showError(`${trimmed} is already added`);
    }
    addPerson({
      id: `p-${Date.now()}`,
      name: trimmed,
      sub: `Added · ${summary.cart[0]?.service.name ?? 'Stitching'}`,
      avatar: '',
      values: [...SIZE_PRESET_VALUES[size]],
    });
    showSuccess(`${trimmed} (${relation.toLowerCase()}) added`);
    close();
  };

  return (
    <Dialog
      open={open}
      onClose={close}
      aria-labelledby="add-person-title"
      fullWidth
      maxWidth="xs"
      slotProps={{ paper: { sx: { borderRadius: '22px', m: 2, width: 'calc(100% - 32px)' } } }}
    >
      <form onSubmit={submit} noValidate>
        <DialogTitle id="add-person-title" sx={{ fontFamily: fonts.heading, fontWeight: 600, fontSize: 24, pb: 0.5 }}>
          Add person
        </DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.25, pt: '12px !important' }}>
          <p style={{ margin: 0, fontSize: 14, color: colors.textBody }}>
            They get separate measurements and a separate piece.
          </p>
          <TextField
            label="Name"
            value={name}
            onChange={e => setName(e.target.value)}
            required
            autoFocus
            fullWidth
            slotProps={{ htmlInput: { maxLength: MAX_NAME + 10 } }}
          />
          <TextField
            select
            label="Relation"
            value={relation}
            onChange={e => setRelation(e.target.value as Relation)}
            fullWidth
          >
            {RELATIONS.map(r => (
              <MenuItem key={r} value={r}>
                {r}
              </MenuItem>
            ))}
          </TextField>
          <div role="group" aria-labelledby="add-person-size">
            <b id="add-person-size" style={{ fontSize: 14 }}>
              Starting size
            </b>
            <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
              {SIZE_PRESETS.map(p => (
                <ChoiceChip key={p} label={p} ariaLabel={`Size ${p}`} selected={size === p} onClick={() => setSize(p)} />
              ))}
            </div>
            <p style={{ margin: '8px 0 0', fontSize: 12.5, color: colors.textMuted }}>
              You can adjust every measurement after adding. The tailor re-measures at the visit for free.
            </p>
          </div>
        </DialogContent>
        <DialogActions sx={{ p: '8px 24px 20px', gap: 1 }}>
          <Button variant="outline" size="sm" onClick={close}>
            Cancel
          </Button>
          <Button size="sm" type="submit" startIcon="plus">
            Add person
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
