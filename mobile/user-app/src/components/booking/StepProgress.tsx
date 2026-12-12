import { type StyleProp, type ViewStyle } from 'react-native';
import { ProgressBar } from '../common';

export type StepProgressProps = {
  /** Current step (1-based). */
  step: number;
  total: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * Thin full-bleed pink progress strip shown under the header in the booking flow
 * ("Step 1 of 2" → 50%). Render it in Screen's `header` slot, right after GradientHeader.
 */
export function StepProgress({ step, total, style }: StepProgressProps) {
  const progress = total > 0 ? Math.min(1, Math.max(0, step / total)) : 0;
  return <ProgressBar progress={progress} height={4} rounded={false} style={style} />;
}
