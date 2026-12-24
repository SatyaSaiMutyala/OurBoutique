import { brand } from '../../theme';
import { AppText, PressableScale } from '../common';

export type TextActionProps = { label: string; onPress: () => void; accessibilityLabel?: string; muted?: boolean };

/** Compact link-style action (13px bold): "Edit", "Set default", "Remove". */
export function TextAction({ label, onPress, accessibilityLabel, muted }: TextActionProps) {
  return (
    <PressableScale onPress={onPress} accessibilityLabel={accessibilityLabel ?? label} hitSlop={10}>
      <AppText size={13} weight="bold" color={muted ? brand.textMuted : brand.magenta}>
        {label}
      </AppText>
    </PressableScale>
  );
}
