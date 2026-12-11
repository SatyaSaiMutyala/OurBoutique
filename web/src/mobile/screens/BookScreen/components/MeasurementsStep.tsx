import { useState } from 'react';
import { useSnackbar } from '../../../../components/feedback';
import { MEASUREMENT_FIELDS, SIZE_PRESET_VALUES } from '../../../../data/user';
import { AddPersonDialog } from '../../../../features/booking/components/AddPersonDialog';
import { VideoGuideDialog } from '../../../../features/booking/components/VideoGuideDialog';
import { MEASUREMENT_STEP, presetOf, shortName } from '../../../../features/booking/utils/measurements';
import { useBooking } from '../../../../store';
import { AppButton, AppHeader, AppScreen, AppText, IconButton, StickyFooter } from '../../../components';
import { app } from '../../../theme';
import { DashedTile } from './DashedTile';
import { InfoBanner } from './InfoBanner';
import { MeasurementRow } from './MeasurementRow';
import { PillChip } from './PillChip';
import { ProfileCard } from './ProfileCard';
import { StepProgress } from './StepProgress';
import { itemNoun, REMEASURE_TIP, SIZE_PILLS, type SizePill } from './steps';

type Props = { backTo: string; onNext: () => void };

/** Step 1 · Measurements (app: MeasurementsScreen) — one profile per person, size pills, ± rows. */
export function MeasurementsStep({ backTo, onNext }: Props) {
  const { draft, summary, patch, setMeasurement, setPersonValues } = useBooking();
  const { showSuccess } = useSnackbar();
  const [guideOpen, setGuideOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);

  const person = draft.people.find(p => p.id === draft.activePersonId) ?? draft.people[0];
  const preset = presetOf(person.values);
  const selectedPill: SizePill = preset && (SIZE_PILLS as readonly string[]).includes(preset) ? (preset as SizePill) : 'Custom';

  const pickPill = (pill: SizePill) => {
    if (pill !== 'Custom') setPersonValues(person.id, SIZE_PRESET_VALUES[pill]);
  };

  const header = (
    <>
      <AppHeader
        title="Measurements"
        subtitle={`${summary.itemCount} ${itemNoun(summary.cart, summary.itemCount)} · one per person`}
        backTo={backTo}
        right={<IconButton icon="video" label="Video guide" onClick={() => setGuideOpen(true)} />}
      />
      <StepProgress step={1} total={3} />
    </>
  );

  const footer = (
    <StickyFooter>
      <AppButton
        onClick={() => {
          showSuccess('Measurements saved');
          onNext();
        }}
      >
        Save &amp; Choose Design
      </AppButton>
    </StickyFooter>
  );

  return (
    <AppScreen header={header} footer={footer} constrain={false} padding="0 0 16px">
      {/* People */}
      <div
        className="fade"
        style={{ padding: '14px 16px', background: app.colors.surface, borderBottom: `1px solid ${app.colors.border}` }}
      >
        <div
          role="radiogroup"
          aria-label="Whose measurements"
          className="no-scrollbar"
          style={{ display: 'flex', gap: 10, maxWidth: app.maxWidth, margin: '0 auto', overflowX: 'auto' }}
        >
          {draft.people.map(p => (
            <div key={p.id} style={{ flex: '1 1 0', minWidth: 140, maxWidth: 240 }}>
              <ProfileCard
                name={p.name}
                subtitle={p.sub}
                image={p.avatar || undefined}
                selected={p.id === person.id}
                onClick={() => patch({ activePersonId: p.id })}
              />
            </div>
          ))}
          <DashedTile icon="plus" ariaLabel="Add person" onClick={() => setAddOpen(true)} style={{ flex: '0 0 54px', minHeight: 58 }} />
        </div>
      </div>

      <InfoBanner tone="tip" message={REMEASURE_TIP} className="fu" />

      {/* Measurements form */}
      <section style={{ marginTop: 8, background: app.colors.surface }} aria-labelledby="measure-title">
        <div style={{ maxWidth: app.maxWidth, margin: '0 auto' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              padding: '14px 16px 6px',
            }}
          >
            <AppText as="h2" id="measure-title" size={16} weight="bold" style={{ flexShrink: 1 }}>
              {shortName(person.name)} · in inches
            </AppText>
            <div role="group" aria-label="Ready size" style={{ display: 'flex', gap: 6 }}>
              {SIZE_PILLS.map(pill => (
                <PillChip
                  key={pill}
                  label={pill}
                  ariaLabel={pill === 'Custom' ? 'Custom size' : `Size ${pill}`}
                  selected={selectedPill === pill}
                  onClick={() => pickPill(pill)}
                />
              ))}
            </div>
          </div>
          {MEASUREMENT_FIELDS.map((label, i) => (
            <MeasurementRow
              key={`${person.id}-${label}`}
              label={label}
              value={person.values[i]}
              step={MEASUREMENT_STEP}
              onChange={v => setMeasurement(person.id, i, v)}
            />
          ))}
        </div>
      </section>

      <VideoGuideDialog open={guideOpen} onClose={() => setGuideOpen(false)} />
      <AddPersonDialog open={addOpen} onClose={() => setAddOpen(false)} />
    </AppScreen>
  );
}
