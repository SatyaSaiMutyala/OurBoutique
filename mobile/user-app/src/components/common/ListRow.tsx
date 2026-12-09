import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';
import { IconTile } from './IconTile';
import { PressableScale } from './PressableScale';

export type ListRowProps = {
  title: string;
  subtitle?: string;
  icon?: IconName;
  /** Custom leading node; overrides icon. */
  leading?: ReactNode;
  /** Custom trailing node; defaults to a chevron when onPress is set. */
  trailing?: ReactNode;
  onPress?: () => void;
  /** Top divider (rows inside a white section). */
  divider?: boolean;
  danger?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Settings-style row: tile · title/subtitle · chevron. */
export function ListRow({ title, subtitle, icon, leading, trailing, onPress, divider, danger, style }: ListRowProps) {
  const styles = useStyles();
  const content = (
    <>
      {leading ??
        (icon ? (
          <IconTile icon={icon} size={44} radius={12} iconSize={22} tint={danger ? colors.dangerTint : 'tintPink'} iconColor={danger ? 'accentDark' : 'primary'} />
        ) : null)}
      <View style={styles.text}>
        <AppText size={15.5} weight="bold">
          {title}
        </AppText>
        {subtitle ? (
          <AppText size={12.5} color="textMuted" numberOfLines={1}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {trailing ?? (onPress ? <Icon name="chevronRight" size={18} color="textPlaceholder" strokeWidth={2.2} /> : null)}
    </>
  );

  const rowStyle = [styles.row, divider && styles.divider, style];
  return onPress ? (
    <PressableScale onPress={onPress} accessibilityLabel={title} activeScale={0.99} style={rowStyle}>
      {content}
    </PressableScale>
  ) : (
    <View style={rowStyle}>{content}</View>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: s(14), paddingHorizontal: s(16), paddingVertical: s(12), backgroundColor: colors.surface },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  text: { flex: 1, gap: s(1) },
}));
