import { useState } from 'react';
import { Box } from '@mui/material';
import { Card, Icon } from '../../../components/common';
import { useSnackbar } from '../../../components/feedback';
import { GridContainer, GridItem } from '../../../components/layout';
import { MEASUREMENT_FIELDS, SIZE_PRESET_VALUES } from '../../../data/user';
import { colors } from '../../../theme/tokens';
import type { PersonMeasurements } from '../../../types/models';
import { formatMeasure, measurementSummary, newId } from './accountUtils';
import { MeasurementDialog } from './MeasurementDialog';
import { Panel } from './Panel';
import { PersonAvatar } from './PersonAvatar';

type Props = {
  people: PersonMeasurements[];
  /** Insert or update a person (matched by id). */
  onSave: (person: PersonMeasurements) => void;
};

type Editing = { person: PersonMeasurements; isNew: boolean } | null;

const linkButton = {
  border: 'none',
  background: 'transparent',
  padding: 0,
  color: colors.primary,
  fontSize: 13,
  fontWeight: 700,
  cursor: 'pointer',
} as const;

function useEditor(onSave: Props['onSave']) {
  const { showSuccess } = useSnackbar();
  const [editing, setEditing] = useState<Editing>(null);
  const dialog = editing && (
    <MeasurementDialog
      person={editing.person}
      isNew={editing.isNew}
      onClose={() => setEditing(null)}
      onSave={p => {
        onSave(p);
        showSuccess(editing.isNew ? `${p.name} added` : `Measurements saved for ${p.name}`);
        setEditing(null);
      }}
    />
  );
  return {
    dialog,
    edit: (person: PersonMeasurements) => setEditing({ person, isNew: false }),
    add: () =>
      setEditing({
        person: { id: newId('person'), name: '', sub: 'Added · Blouse', avatar: '', values: [...SIZE_PRESET_VALUES.M] },
        isNew: true,
      }),
  };
}

/** Overview card from the design: "Saved measurements" with one row per person + Edit. */
export function MeasurementsOverview({ people, onSave }: Props) {
  const { dialog, edit } = useEditor(onSave);
  return (
    <Card className="fu d2" sx={{ p: { xs: 2.25, sm: 2.75 }, height: '100%' }}>
      <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Saved measurements</h2>
      {people.map(p => (
        <div key={p.id} style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 14 }}>
          <PersonAvatar name={p.name} src={p.avatar} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <b>{p.name}</b>
            <div style={{ fontSize: 13, color: colors.textMuted }}>{measurementSummary(p)}</div>
          </div>
          <button type="button" style={linkButton} onClick={() => edit(p)} aria-label={`Edit measurements for ${p.name}`}>
            Edit
          </button>
        </div>
      ))}
      {dialog}
    </Card>
  );
}

/** /account/measurements — every saved person with all 8 values, Edit and Add person. */
export function MeasurementsSection({ people, onSave }: Props) {
  const { dialog, edit, add } = useEditor(onSave);
  return (
    <Panel
      title="Saved measurements"
     
      className="fu d1"
      action={
        <button type="button" onClick={add} style={{ ...linkButton, fontSize: 14, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <Icon name="plus" size={16} />
          Add person
        </button>
      }
    >
      <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {people.map((p, i) => (
          <Box
            component="li"
            key={p.id}
            className={`fu d${Math.min(i + 1, 9)}`}
            sx={{ px: { xs: 2, sm: 2.75 }, py: 2.5, borderBottom: `1px solid ${colors.border}` }}
          >
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <PersonAvatar name={p.name} src={p.avatar} size={56} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <b style={{ fontSize: 16 }}>{p.name}</b>
                <div style={{ fontSize: 13, color: colors.textMuted }}>{measurementSummary(p)}</div>
              </div>
              <button
                type="button"
                className="press"
                onClick={() => edit(p)}
                aria-label={`Edit measurements for ${p.name}`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '8px 14px',
                  borderRadius: 10,
                  border: `1.5px solid ${colors.primary}`,
                  background: 'transparent',
                  color: colors.primary,
                  fontSize: 14,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <Icon name="edit" size={15} />
                Edit
              </button>
            </div>
            <GridContainer spacing={1} sx={{ mt: 1.75 }}>
              {MEASUREMENT_FIELDS.map((field, idx) => (
                <GridItem key={field} size={{ xs: 6, sm: 3 }}>
                  <Box sx={{ px: 1.5, py: 1, borderRadius: '12px', background: colors.tintSoft, border: `1px solid ${colors.border}` }}>
                    <div style={{ fontSize: 12, color: colors.textMuted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {field}
                    </div>
                    <b style={{ fontSize: 15 }}>{formatMeasure(p.values[idx])}&quot;</b>
                  </Box>
                </GridItem>
              ))}
            </GridContainer>
          </Box>
        ))}
      </ul>
      <Box sx={{ px: { xs: 2, sm: 2.75 }, py: 2, display: 'flex', gap: 1, alignItems: 'center', color: colors.textMuted, fontSize: 13 }}>
        <Icon name="info" size={16} color={colors.textMuted} />
        Pick any saved person while booking — the tailor re-measures at the home visit.
      </Box>
      {dialog}
    </Panel>
  );
}
