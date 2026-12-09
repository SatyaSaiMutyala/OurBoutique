import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, createStyles } from '../../theme';
import type { VendorOrder } from '../../types/models';
import { AppText, Avatar, PressableScale } from '../common';
import { GradientProgress } from './GradientProgress';

export type WorkOrderRowProps = {
  order: VendorOrder;
  /** Second line, e.g. "Blouse × 2 · Due Sat". */
  subtitle: string;
  /** Shows the animated progress bar + percentage (work board). */
  showProgress?: boolean;
  /** Trailing node (status pill, amount…). */
  right?: ReactNode;
  onPress?: () => void;
  /** Draws the 1px top divider (default true). */
  divider?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Order list row from the work board (design 13): avatar · name / #id · subtitle · progress · tag. */
export function WorkOrderRow({ order, subtitle, showProgress, right, onPress, divider = true, style }: WorkOrderRowProps) {
  const styles = useStyles();
  return (
    <PressableScale
      onPress={onPress}
      disabled={!onPress}
      activeScale={0.98}
      accessibilityLabel={`Order ${order.id}, ${order.customer.name}`}
      style={[styles.row, divider && styles.divider, style]}
    >
      <Avatar source={order.customer.avatar} size={42} />
      <View style={styles.body}>
        <View style={styles.top}>
          <AppText size={14.5} weight="bold" numberOfLines={1} style={styles.name}>
            {order.customer.name}
          </AppText>
          <AppText size={12} color="textMuted">
            #{order.id}
          </AppText>
        </View>
        <AppText size={12.5} color="textBody" numberOfLines={1}>
          {subtitle}
        </AppText>
        {showProgress ? (
          <View style={styles.progress}>
            <GradientProgress percent={order.progress} />
            <AppText size={11.5} weight="bold" color="primary">
              {order.progress}%
            </AppText>
          </View>
        ) : null}
      </View>
      {right}
    </PressableScale>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(12),
    paddingVertical: s(12),
    paddingHorizontal: s(16),
    backgroundColor: colors.surface,
  },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  body: { flex: 1 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: s(8) },
  name: { flexShrink: 1 },
  progress: { flexDirection: 'row', alignItems: 'center', gap: s(8), marginTop: s(6) },
}));
