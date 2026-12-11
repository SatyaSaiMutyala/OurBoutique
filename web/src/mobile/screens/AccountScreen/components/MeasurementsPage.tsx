import { useState } from 'react';
import { Icon } from '../../../../components/common';
import { useSnackbar } from '../../../../components/feedback';
import { formatMeasure, measurementSummary, newId } from '../../../../features/account/components/accountUtils';
import { MeasurementDialog } from '../../../../features/account/components/MeasurementDialog';
import { PersonAvatar } from '../../../../features/account/components/PersonAvatar';
import { MEASUREMENT_FIELDS, SIZE_PRESET_VALUES, savedPeople } from '../../../../data/user';
import type { PersonMeasurements } from '../../../../types/models';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { AppSection } from './AppSection';
import { DashedAddButton } from './DashedAddButton';
import { SectionScreen } from './SectionScreen';
import { SmallButton } from './SmallButton';

type Editing = { person: PersonMeasurements; isNew: boolean } | null;

/** /account/measurements — every saved person with all 8 values, Edit and Add person. */
export function MeasurementsPage() {
  const { showSuccess } = useSnackbar();
  // Local copy until the profile APIs exist (same as the desktop account page).
  const [people, setPeople] = useState(() => savedPeople.map(p => ({ ...p, values: [...p.values] })));
  const [editing, setEditing] = useState<Editing>(null);

  const save = (person: PersonMeasurements) => {
    setPeople(list => (list.some(p => p.id === person.id) ? list.map(p => (p.id === person.id ? person : p)) : [...list, person]));
    showSuccess(editing?.isNew ? `${person.name} added` : `Measurements saved for ${person.name}`);
    setEditing(null);
  };

  const add = () =>
    setEditing({
      person: { id: newId('person'), name: '', sub: 'Added · Blouse', avatar: '', values: [...SIZE_PRESET_VALUES.M] },
      isNew: true,
    });

  return (
    <SectionScreen title="Saved measurements" subtitle={`${people.length} people · reused in 1 tap`}>
      {people.map((p, i) => (
        <AppSection key={p.id} first={i === 0} animateIndex={i + 1}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <PersonAvatar name={p.name} src={p.avatar} size={50} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <AppText as="h2" size={15} weight="bold" lines={1}>
                {p.name}
              </AppText>
              <AppText size={12.5} color="textMuted" lines={1}>
                {measurementSummary(p)}
              </AppText>
            </div>
            <SmallButton variant="outline" icon="edit" onClick={() => setEditing({ person: p, isNew: false })} ariaLabel={`Edit measurements for ${p.name}`}>
              Edit
            </SmallButton>
          </div>
          <dl style={{ margin: '14px 0 0', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 8 }}>
            {MEASUREMENT_FIELDS.map((field, idx) => (
              <div
                key={field}
                style={{ padding: '8px 12px', borderRadius: 12, background: app.colors.surfaceSelected, border: `1px solid ${app.colors.border}` }}
              >
                <AppText as="dt" size={12} color="textMuted" lines={1}>
                  {field}
                </AppText>
                <AppText as="dd" size={15} weight="bold">
                  {formatMeasure(p.values[idx])}&quot;
                </AppText>
              </div>
            ))}
          </dl>
        </AppSection>
      ))}
      <AppSection animateIndex={people.length + 1}>
        <DashedAddButton label="Add person" onClick={add} />
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 12 }}>
          <Icon name="info" size={15} color={app.colors.textMuted} />
          <AppText size={12.5} color="textMuted">
            Pick any saved person while booking — the tailor re-measures at the home visit.
          </AppText>
        </div>
      </AppSection>
      {editing && <MeasurementDialog person={editing.person} isNew={editing.isNew} onClose={() => setEditing(null)} onSave={save} />}
    </SectionScreen>
  );
}
