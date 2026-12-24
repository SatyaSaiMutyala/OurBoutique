import { brand, colors, createStyles } from '../../theme';
import { AppText, Icon, PressableScale, type IconName } from '../common';

type Props = {
  label: string;
  selected: boolean;
  onPress: () => void;
  /** sm = quick filter row, md = filter sheet. */
  size?: 'sm' | 'md';
  /** Shows a ✕ (a style picked on Home). */
  removable?: boolean;
  radio?: boolean;
  icon?: IconName;
};

/** Pink toggle pill (Fastrack, Rating 4.5+, Offers…). */
export function OptionPill({ label, selected, onPress, size = 'md', removable, radio, icon }: Props) {
  const styles = useStyles();
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole={radio ? 'radio' : 'button'}
      accessibilityState={radio ? { checked: selected } : { selected }}
      accessibilityLabel={removable ? `Remove ${label} filter` : label}
      style={[styles.pill, styles[size], selected && styles.on]}
    >
      {icon ? <Icon name={icon} size={16} color={brand.plum} strokeWidth={2} /> : null}
      <AppText size={size === 'sm' ? 13 : 14} weight={selected ? 'semibold' : 'medium'} color={selected ? brand.plum : brand.text}>
        {label}
      </AppText>
      {removable ? <Icon name="close" size={14} color={brand.plum} strokeWidth={2.4} /> : null}
    </PressableScale>
  );
}

const useStyles = createStyles(({ s }) => ({
  pill: { flexDirection: 'row', alignItems: 'center', gap: s(5), borderRadius: 999, borderWidth: 1.4, borderColor: brand.cardBorder, backgroundColor: colors.surface },
  sm: { height: s(32), paddingHorizontal: s(13) },
  md: { height: s(36), paddingHorizontal: s(14) },
  on: { borderColor: brand.plum, backgroundColor: brand.pinkCard },
}));
