import { SIZE_PRESETS, SIZE_PRESET_VALUES, type SizePreset } from '../../../data/user';

/** Measurement step used by the − / + buttons (inches). */
export const MEASUREMENT_STEP = 0.5;

/** The ready size these values equal exactly, or null for custom measurements. */
export function presetOf(values: number[]): SizePreset | null {
  return SIZE_PRESETS.find(p => SIZE_PRESET_VALUES[p].every((v, i) => v === values[i])) ?? null;
}

/** "Priya (Me)" → "Priya" */
export const shortName = (name: string) => name.replace(' (Me)', '');
