import { Shimmer } from '../../../../components/feedback/skeleton/Shimmer';
import { AppText } from '../../../components';
import { app } from '../../../theme';

/** Inner width of one of three stat tiles on a 360px phone. */
const FIT_WIDTH = 82;

/** Shrinks long values (referral code) to fit, like RN `adjustsFontSizeToFit` (min scale 0.6). */
const fitSize = (value: string) => Math.max(21 * 0.6, Math.min(21, FIT_WIDTH / (value.length * 0.62)));

/** Soft lavender / pink stat tile ("₹125 · Total won") with a serif plum value. */
export function StatCard({ value, label, tint = app.brand.lavenderCard, loading }: { value: string; label: string; tint?: string; /** Shimmer in place of the value. */ loading?: boolean }) {
  return (
    <div
      role="group"
      aria-label={loading ? `${label}: loading` : `${label}: ${value}`}
      style={{ flex: 1, minWidth: 0, padding: '12px 10px', borderRadius: 14, background: tint, border: `1px solid ${app.brand.cardBorder}`, textAlign: 'center' }}
    >
      {loading ? (
        <Shimmer w="60%" h={20} r={6} style={{ margin: '4px auto' }} />
      ) : (
        <AppText size={fitSize(value)} weight="bold" family="serif" color={app.brand.plum} lines={1} lineHeight={28}>
          {value}
        </AppText>
      )}
      <AppText size={12} color={app.brand.textMuted} lines={1}>
        {label}
      </AppText>
    </div>
  );
}
