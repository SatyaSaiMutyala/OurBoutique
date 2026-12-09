import { useId, useState } from 'react';
import { Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material';
import { Button } from '../../../components/common';
import { useSnackbar } from '../../../components/feedback';
import { MEASUREMENT_MAX, MEASUREMENT_MIN, MEASUREMENT_STEP } from '../../../data/account';
import { MEASUREMENT_FIELDS } from '../../../data/user';
import { GridContainer, GridItem } from '../../../components/layout';
import { colors, fonts } from '../../../theme/tokens';
import type { PersonMeasurements } from '../../../types/models';

type Props = {
  /** Person being edited, or a blank draft when adding. */
  person: PersonMeasurements;
  isNew: boolean;
  onClose: () => void;
  onSave: (person: PersonMeasurements) => void;
};

/** Edit/add a measurement profile: name (when adding) + the 8 fields in inches. */
export function MeasurementDialog({ person, isNew, onClose, onSave }: Props) {
  const titleId = useId();
  const { showError } = useSnackbar();
  const [name, setName] = useState(isNew ? '' : person.name);
  const [values, setValues] = useState<string[]>(person.values.map(String));

  const save = () => {
    if (!name.trim()) {
      showError('Enter a name for this person');
      return;
    }
    const bad = values.findIndex(raw => {
      const v = Number(raw);
      return raw.trim() === '' || !Number.isFinite(v) || v <= MEASUREMENT_MIN || v > MEASUREMENT_MAX;
    });
    if (bad !== -1) {
      showError(`${MEASUREMENT_FIELDS[bad]} must be between ${MEASUREMENT_MIN} and ${MEASUREMENT_MAX} inches`);
      return;
    }
    onSave({ ...person, name: name.trim(), values: values.map(Number) });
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
      <DialogTitle id={titleId} sx={{ fontFamily: fonts.heading, fontWeight: 600, fontSize: 22, pb: 0.5 }}>
        {isNew ? 'Add person' : `Edit ${person.name}`}
      </DialogTitle>
      <DialogContent>
        <p style={{ margin: '0 0 16px', fontSize: 14, color: colors.textMuted }}>
          All values in inches. Your tailor re-checks them at the home visit.
        </p>
        <GridContainer spacing={2}>
          {isNew && (
            <GridItem size={12}>
              <TextField label="Name" value={name} onChange={e => setName(e.target.value)} fullWidth autoFocus />
            </GridItem>
          )}
          {MEASUREMENT_FIELDS.map((field, i) => (
            <GridItem key={field} size={{ xs: 6, sm: 4 }}>
              <TextField
                label={field}
                type="number"
                value={values[i]}
                onChange={e => setValues(v => v.map((x, j) => (j === i ? e.target.value : x)))}
                fullWidth
                slotProps={{ htmlInput: { step: MEASUREMENT_STEP, min: MEASUREMENT_MIN, max: MEASUREMENT_MAX, inputMode: 'decimal' } }}
              />
            </GridItem>
          ))}
        </GridContainer>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3, gap: 1, flexWrap: 'wrap' }}>
        <Button variant="outline" size="sm" onClick={onClose}>
          Cancel
        </Button>
        <Button size="sm" onClick={save}>
          {isNew ? 'Add person' : 'Save'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
