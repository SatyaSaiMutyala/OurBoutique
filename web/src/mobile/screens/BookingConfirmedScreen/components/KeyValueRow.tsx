import { AppText, type AppTextWeight } from '../../../components';
import { app } from '../../../theme';

type Props = { label: string; value: string; valueColor?: string; valueWeight?: AppTextWeight; size?: number };

/** "Label ........ value" line used in bills and receipts (14.5px, 6px vertical padding). */
export function KeyValueRow({ label, value, valueColor = app.brand.text, valueWeight = 'semibold', size = 14.5 }: Props) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, padding: '6px 0' }}>
      <AppText size={size} color={app.brand.textMuted} style={{ flexShrink: 1 }}>
        {label}
      </AppText>
      <AppText size={size} weight={valueWeight} color={valueColor} align="right" style={{ flexShrink: 1 }}>
        {value}
      </AppText>
    </div>
  );
}
