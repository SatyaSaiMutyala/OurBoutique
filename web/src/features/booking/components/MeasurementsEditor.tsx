import { useState } from 'react';
import { GridContainer, GridItem } from '../../../components/layout';
import { MEASUREMENT_FIELDS, SIZE_PRESETS, SIZE_PRESET_VALUES, type SizePreset } from '../../../data/user';
import { useBooking } from '../../../store';
import { colors } from '../../../theme/tokens';
import type { PersonMeasurements } from '../../../types/models';
import { formatInches } from '../../../utils/format';
import { MEASUREMENT_STEP, presetOf, shortName } from '../utils/measurements';
import { ChoiceChip } from './ChoiceChip';

const stepButton = {
  width: 30,
  height: 30,
  borderRadius: 8,
  border: 'none',
  background: colors.white,
  color: colors.primary,
  fontSize: 18,
  cursor: 'pointer',
  flexShrink: 0,
} as const;

/** "{who}’s measurements (inches)" — size presets + 8 rows of − value +. */
export function MeasurementsEditor({ person }: { person: PersonMeasurements }) {
  const { setMeasurement, setPersonValues } = useBooking();
  /** Custom values remembered per person, so "Custom" can restore them after trying a size. */
  const [customValues, setCustomValues] = useState<Record<string, number[]>>({});
  const preset = presetOf(person.values);
  const who = shortName(person.name);

  const pickPreset = (p: SizePreset) => {
    if (!preset) setCustomValues(c => ({ ...c, [person.id]: person.values }));
    setPersonValues(person.id, SIZE_PRESET_VALUES[p]);
  };
  const pickCustom = () => {
    const saved = customValues[person.id];
    if (!preset || !saved) return;
    setPersonValues(person.id, saved);
  };

  return (
    <>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: 4,
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <b id="measurements-title" style={{ fontSize: 17 }}>
          {who}’s measurements (inches)
        </b>
        <span role="group" aria-label="Ready size" style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <ChoiceChip label="Custom" selected={!preset} onClick={pickCustom} />
          {SIZE_PRESETS.map(p => (
            <ChoiceChip key={p} label={p} ariaLabel={`Size ${p}`} selected={preset === p} onClick={() => pickPreset(p)} />
          ))}
        </span>
      </div>
      <GridContainer spacing={1.5} role="group" aria-labelledby="measurements-title" sx={{ mt: -0.5 }}>
        {MEASUREMENT_FIELDS.map((label, i) => {
          const value = person.values[i] ?? 0;
          return (
            <GridItem key={label} size={{ xs: 12, sm: 6, lg: 4 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                  padding: '10px 12px',
                  borderRadius: 12,
                  background: colors.tintMuted,
                }}
              >
                <span style={{ fontSize: 14.5 }}>{label}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <button
                    type="button"
                    aria-label={`Decrease ${label}`}
                    disabled={value <= 0}
                    onClick={() => setMeasurement(person.id, i, Math.max(0, value - MEASUREMENT_STEP))}
                    style={{ ...stepButton, opacity: value <= 0 ? 0.5 : 1 }}
                  >
                    −
                  </button>
                  <b aria-live="polite" aria-label={`${label} ${formatInches(value)}`} style={{ width: 48, textAlign: 'center' }}>
                    {formatInches(value)}
                  </b>
                  <button
                    type="button"
                    aria-label={`Increase ${label}`}
                    onClick={() => setMeasurement(person.id, i, value + MEASUREMENT_STEP)}
                    style={stepButton}
                  >
                    +
                  </button>
                </span>
              </div>
            </GridItem>
          );
        })}
      </GridContainer>
    </>
  );
}
