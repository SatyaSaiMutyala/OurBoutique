import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText, Icon, IconTile, PressableScale, type IconName } from '../common';

/** Design tile tint for destructive rows (Logout): #FDE4E4. */
const DANGER_TINT = colors.dangerTint;

export type MenuRowProps = {
  title: string;
  subtitle?: string;
  icon: IconName;
  onPress?: () => void;
  /** Replaces the default chevron. */
  trailing?: ReactNode;
  /** Hairline divider above the row. */
  divider?: boolean;
  /** Red-tinted icon tile (Logout). */
  danger?: boolean;
  /** Row padding 12/16 (default). Set false when the row sits inside a padded block. */
  padded?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Account-style row: 44px tinted icon tile · title / subtitle · chevron (or custom trailing). */
export function MenuRow({ title, subtitle, icon, onPress, trailing, divider, danger, padded = true, style }: MenuRowProps) {
  const styles = useStyles();
  return (
    <PressableScale
      onPress={onPress}
      disabled={!onPress}
      activeScale={0.99}
      accessibilityLabel={title}
      style={[styles.row, padded && styles.padded, divider && styles.divider, style]}
    >
      <IconTile
        icon={icon}
        size={44}
        radius={14}
        iconSize={22}
        tint={danger ? DANGER_TINT : 'tintPink'}
        iconColor={danger ? 'accentDark' : 'primary'}
      />
      <View style={styles.text}>
        <AppText size={15} weight="semibold" numberOfLines={1}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText size={12.5} color="textMuted" numberOfLines={1} style={styles.subtitle}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {trailing ?? <Icon name="chevronRight" size={18} color="textPlaceholder" strokeWidth={2} />}
    </PressableScale>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: s(14), backgroundColor: colors.surface },
  padded: { paddingVertical: s(12), paddingHorizontal: s(16) },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  text: { flex: 1, minWidth: 0 },
  subtitle: { marginTop: s(2) },
}));
