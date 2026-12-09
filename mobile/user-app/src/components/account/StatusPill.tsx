import { View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, createStyles } from '../../theme';
import type { CustomerStage } from '../../contract';
import { AppText } from '../common';

const TONES: Record<CustomerStage, { bg: string; fg: string }> = {
  requested: { bg: colors.surfaceMuted, fg: colors.textMuted },
  visitScheduled: { bg: colors.infoTint, fg: colors.infoText },
  paymentDue: { bg: colors.warningTintStrong, fg: colors.warning },
  stitching: { bg: colors.tintLavender, fg: colors.violet },
  outForDelivery: { bg: colors.tintPink, fg: colors.primary },
  delivered: { bg: colors.successTint, fg: colors.success },
  cancelled: { bg: colors.dangerTint, fg: colors.accentDark },
};

export type StatusPillProps = {
  status: CustomerStage;
  label: string;
  style?: StyleProp<ViewStyle>;
};

/** Rounded order-status pill: "Delivered · 6 Dec", "Home visit · Tue 9 Dec". */
export function StatusPill({ status, label, style }: StatusPillProps) {
  const styles = useStyles();
  const tone = TONES[status];
  return (
    <View style={[styles.pill, { backgroundColor: tone.bg }, style]}>
      <AppText size={11} weight="bold" color={tone.fg} numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  pill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(4),
    paddingHorizontal: s(9),
    paddingVertical: s(4),
    borderRadius: s(20),
  },
}));
