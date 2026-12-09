import { View } from 'react-native';
import { AppText, PressableScale } from '../../../components/common';
import { colors, createStyles } from '../../../theme';

type Props = {
  label: string;
  sub: string;
  emoji: string;
  selected: boolean;
  disabled?: boolean;
  onPress: () => void;
};

/** "Who delivers?" card (design 15): emoji disc · name · role, brand border when picked. */
export function DelivererOption({ label, sub, emoji, selected, disabled, onPress }: Props) {
  const styles = useStyles();
  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="radio"
      accessibilityLabel={`${label}, ${sub}`}
      accessibilityState={{ selected, disabled: !!disabled }}
      style={[styles.card, selected && styles.selected]}
    >
      <View style={styles.emoji}>
        <AppText size={16}>{emoji}</AppText>
      </View>
      <View style={styles.text}>
        <AppText size={14} weight="bold" numberOfLines={1}>
          {label}
        </AppText>
        <AppText size={11.5} color="textMuted" numberOfLines={1}>
          {sub}
        </AppText>
      </View>
    </PressableScale>
  );
}

const useStyles = createStyles(({ s }) => ({
  card: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(10),
    padding: s(10),
    borderRadius: s(12),
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  selected: { borderColor: colors.primary, backgroundColor: colors.surfaceSelected },
  emoji: { width: s(36), height: s(36), borderRadius: s(18), backgroundColor: colors.tintPink, alignItems: 'center', justifyContent: 'center' },
  text: { flexShrink: 1 },
}));
