import type { CustomerStage } from '../../../../contract';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { extraColors } from './tokens';

const TONES: Record<CustomerStage, { bg: string; fg: string }> = {
  requested: { bg: app.colors.surfaceMuted, fg: app.colors.textMuted },
  visitScheduled: { bg: extraColors.infoTint, fg: extraColors.infoText },
  paymentDue: { bg: extraColors.warningTintStrong, fg: app.colors.warning },
  stitching: { bg: app.colors.tintLavender, fg: extraColors.violet },
  outForDelivery: { bg: app.colors.tintPink, fg: app.colors.primary },
  delivered: { bg: app.colors.successTint, fg: app.colors.success },
  cancelled: { bg: extraColors.dangerTint, fg: app.colors.accentDark },
};

/** Rounded order-status pill: "Delivered · 6 Dec", "Home visit · Tue 9 Dec". */
export function StatusPill({ status, label }: { status: CustomerStage; label: string }) {
  const tone = TONES[status];
  return (
    <span
      style={{
        alignSelf: 'flex-start',
        display: 'inline-flex',
        alignItems: 'center',
        maxWidth: '100%',
        padding: '4px 9px',
        borderRadius: 20,
        background: tone.bg,
        margin: '4px 0 8px',
      }}
    >
      <AppText as="span" size={11} weight="bold" color={tone.fg} lines={1}>
        {label}
      </AppText>
    </span>
  );
}
