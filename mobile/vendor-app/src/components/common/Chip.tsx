import { View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';
import { PressableScale } from './PressableScale';

export type ChipProps = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: IconName;
  /** soft = pink tint when selected (default); solid = filled brand colour when selected. */
  variant?: 'soft' | 'solid';
  size?: 'md' | 'sm';
  style?: StyleProp<ViewStyle>;
};

/** Selectable pill used for filters, tags, address labels, quick replies. */
export function Chip({ label, selected, onPress, icon, variant = 'soft', size = 'md', style }: ChipProps) {
  const styles = useStyles();
  const solid = variant === 'solid' && selected;
  const fg = solid ? colors.white : selected ? colors.primary : colors.text;
  return (
    <PressableScale
      onPress={onPress}
      disabled={!onPress}
      accessibilityState={{ selected: !!selected }}
      style={[
        styles.base,
        size === 'sm' && styles.sm,
        selected && styles.selected,
        solid && styles.solid,
        style,
      ]}
    >
      <View style={styles.row}>
        {icon && <Icon name={icon} size={14} color={selected ? 'primary' : 'textMuted'} strokeWidth={2} />}
        <AppText size={size === 'sm' ? 12.5 : 13.5} weight={selected ? 'bold' : 'semibold'} color={fg}>
          {label}
        </AppText>
      </View>
    </PressableScale>
  );
}

const useStyles = createStyles(({ s }) => ({
  base: {
    height: s(34),
    paddingHorizontal: s(14),
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    justifyContent: 'center',
  },
  sm: { height: s(28), paddingHorizontal: s(10) },
  row: { flexDirection: 'row', alignItems: 'center', gap: s(6) },
  selected: { borderColor: colors.primary, backgroundColor: colors.surfaceSelected },
  solid: { backgroundColor: colors.primary, borderColor: colors.primary },
}));
