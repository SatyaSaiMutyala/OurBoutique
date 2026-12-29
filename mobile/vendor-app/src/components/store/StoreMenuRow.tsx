import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText, Icon, IconTile, PressableScale, type IconName } from '../common';
import { Shimmer } from '../feedback/Shimmer';

export type StoreMenuRowProps = {
  title: string;
  subtitle?: string;
  /** The subtitle's numbers are loading: a short shimmer line in its place. */
  subtitleLoading?: boolean;
  icon: IconName;
  onPress?: () => void;
  /** Replaces the default chevron. */
  trailing?: ReactNode;
  /** Hairline divider above the row. */
  divider?: boolean;
  /** Red-tinted icon tile (Logout). */
  danger?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Store menu row: 44px tinted icon tile · title / subtitle · chevron (or custom trailing). */
export function StoreMenuRow({ title, subtitle, subtitleLoading, icon, onPress, trailing, divider, danger, style }: StoreMenuRowProps) {
  const styles = useStyles();
  return (
    <PressableScale
      onPress={onPress}
      disabled={!onPress}
      activeScale={0.99}
      accessibilityLabel={title}
      accessibilityHint={subtitleLoading ? 'Loading' : subtitle}
      style={[styles.row, divider && styles.divider, style]}
    >
      <IconTile
        icon={icon}
        size={44}
        radius={14}
        iconSize={22}
        tint={danger ? 'dangerTint' : 'tintPink'}
        iconColor={danger ? 'accentDark' : 'primary'}
      />
      <View style={styles.text}>
        <AppText size={15} weight="semibold" numberOfLines={1}>
          {title}
        </AppText>
        {subtitleLoading ? (
          <Shimmer w={150} h={11} style={styles.subtitleLoading} />
        ) : subtitle ? (
          <AppText size={12.5} color="textMuted" numberOfLines={1} style={styles.subtitle}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {trailing ?? <Icon name="chevronRight" size={18} color="textPlaceholder" strokeWidth={2} />}
    </PressableScale>
  );
}

/** Small green "✓" pill used as the trailing element of verified rows. */
export function VerifiedTick() {
  const styles = useStyles();
  return (
    <View style={styles.tick}>
      <AppText size={11} weight="bold" color="success">
        ✓
      </AppText>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(14),
    paddingVertical: s(12),
    paddingHorizontal: s(16),
    backgroundColor: colors.surface,
  },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  text: { flex: 1, minWidth: 0 },
  subtitle: { marginTop: s(2) },
  subtitleLoading: { marginTop: s(6), marginBottom: s(2) },
  tick: {
    paddingVertical: s(4),
    paddingHorizontal: s(9),
    borderRadius: s(20),
    backgroundColor: colors.successTint,
  },
}));
