import type { PersonMeasurements } from '../../../types/models';

/** 36 → "36" · 10.5 → "10.5" */
export const formatMeasure = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1));

/** "Bust 36 · Waist 30 · Hip 38" (first three measurement fields). */
export const measurementSummary = (p: PersonMeasurements) =>
  `Bust ${formatMeasure(p.values[0])} · Waist ${formatMeasure(p.values[1])} · Hip ${formatMeasure(p.values[2])}`;

/** "Priya (Me)" → "P" — avatar fallback for people added without a photo. */
export const initials = (name: string) =>
  name
    .replace(/\(.*\)/, '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(w => w[0]?.toUpperCase() ?? '')
    .join('');

export const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}`;
