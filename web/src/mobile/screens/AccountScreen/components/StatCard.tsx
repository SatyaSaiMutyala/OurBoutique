import { AppText } from '../../../components';
import { app } from '../../../theme';
import { extraColors } from './tokens';

/** Inner width of one of three stat tiles on a 360px phone (RN shrinks the value to fit). */
const FIT_WIDTH = 78;

/** RN `adjustsFontSizeToFit` (min scale 0.6) approximated from the value length. */
const fitSize = (value: string) => Math.max(22 * 0.6, Math.min(22, FIT_WIDTH / (value.length * 0.62)));

/** Translucent stat tile used inside gradient headers ("₹125 · Total won"). */
export function StatCard({ value, label }: { value: string; label: string }) {
  return (
    <div
      role="group"
      aria-label={`${label}: ${value}`}
      style={{ flex: 1, minWidth: 0, padding: 12, borderRadius: 14, background: app.colors.overlayLight }}
    >
      <AppText size={fitSize(value)} weight="bold" color="white" lines={1} lineHeight={29}>
        {value}
      </AppText>
      <AppText size={12} color={extraColors.white85} lines={1}>
        {label}
      </AppText>
    </div>
  );
}
