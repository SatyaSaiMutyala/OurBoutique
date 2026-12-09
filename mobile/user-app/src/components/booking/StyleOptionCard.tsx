import Svg, { Path } from 'react-native-svg';
import { type StyleProp, type ViewStyle } from 'react-native';
import { AppText, PressableScale } from '../common';
import { colors, createStyles } from '../../theme';
import { useResponsive } from '../../hooks/useResponsive';

export type StyleOptionCardProps = {
  label: string;
  /** SVG path drawn in a 34 × 30 viewBox (neck / sleeve glyph). */
  path: string;
  selected?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

/** Selectable card with a line-drawn style glyph and caption (Round, Boat, V Neck… / Sleeveless, Elbow…). */
export function StyleOptionCard({ label, path, selected, onPress, style }: StyleOptionCardProps) {
  const styles = useStyles();
  const { s } = useResponsive();
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!selected }}
      style={[styles.card, selected && styles.selected, style]}
    >
      <Svg width={s(34)} height={s(30)} viewBox="0 0 34 30" fill="none">
        <Path d={path} stroke={colors.primary} strokeWidth={1.8} strokeLinecap="round" fill="none" />
      </Svg>
      <AppText size={11.5} weight="semibold" numberOfLines={1}>
        {label}
      </AppText>
    </PressableScale>
  );
}

const useStyles = createStyles(({ s }) => ({
  card: {
    alignItems: 'center',
    gap: s(6),
    paddingVertical: s(10),
    borderRadius: s(12),
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  selected: { borderColor: colors.primary, backgroundColor: colors.surfaceSelected },
}));
