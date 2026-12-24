import type { ReactNode } from 'react';
import { View } from 'react-native';
import { brand, createStyles } from '../../theme';
import { AppText, Icon, IconTile, PressableScale, type IconName } from '../common';

export type MenuRowProps = {
  title: string;
  subtitle?: string;
  icon: IconName;
  onPress?: () => void;
  /** Replaces the default chevron. */
  trailing?: ReactNode;
  /** Hairline divider above the row. */
  divider?: boolean;
  /** Icon tile tint (default soft pink; pass lavender to alternate). */
  tint?: string;
  iconColor?: string;
  accessibilityLabel?: string;
};

/** Menu row inside a soft card: tinted icon tile · title / subtitle · chevron (or custom trailing). */
export function MenuRow({ title, subtitle, icon, onPress, trailing, divider, tint = brand.chipTile, iconColor = brand.plum, accessibilityLabel }: MenuRowProps) {
  const styles = useStyles();
  return (
    <PressableScale onPress={onPress} activeScale={0.99} accessibilityLabel={accessibilityLabel ?? title} style={[styles.row, divider && styles.divider]}>
      <IconTile icon={icon} size={42} radius={12} iconSize={21} tint={tint} iconColor={iconColor} />
      <View style={styles.text}>
        <AppText size={15} weight="semibold" color={brand.text} numberOfLines={1}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText size={12.5} color={brand.textMuted} numberOfLines={1} style={styles.subtitle}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {trailing ?? <Icon name="chevronRight" size={18} color={brand.stepIdle} strokeWidth={2} />}
    </PressableScale>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: s(13), paddingVertical: s(12), paddingHorizontal: s(14) },
  divider: { borderTopWidth: 1, borderTopColor: brand.divider },
  text: { flex: 1, minWidth: 0 },
  subtitle: { marginTop: s(2) },
}));
