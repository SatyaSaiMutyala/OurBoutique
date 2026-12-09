import { View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText, Icon } from '../common';

export type StatusPillTone = 'success' | 'brand';

export type StatusPillProps = {
  label: string;
  /** success = green tint with a check (Done / Verified / Linked); brand = solid magenta (Continue). */
  tone?: StatusPillTone;
  style?: StyleProp<ViewStyle>;
};

/** Rounded status pill used across the onboarding screens (design: 11px bold, 4×9 padding, 20px radius). */
export function StatusPill({ label, tone = 'success', style }: StatusPillProps) {
  const styles = useStyles();
  const success = tone === 'success';
  return (
    <View style={[styles.pill, success ? styles.success : styles.brand, style]}>
      {success && <Icon name="check" size={14} color="success" strokeWidth={2.2} />}
      <AppText size={11} weight="bold" color={success ? 'success' : 'white'} numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(4),
    paddingVertical: s(4),
    paddingHorizontal: s(9),
    borderRadius: s(20),
    flexShrink: 0,
  },
  success: { backgroundColor: colors.successTint },
  brand: { backgroundColor: colors.primary },
}));
