import { colors, createStyles } from '../../../theme';
import { AppText, Icon, PressableScale } from '../../../components/common';
import { View } from 'react-native';

type Props = { label: string; value: string; onPress: () => void; divider?: boolean };

/** "Fabric type ........ Blouse Piece ⌄" — tapping cycles through the preset options. */
export function FabricFieldRow({ label, value, onPress, divider }: Props) {
  const styles = useStyles();
  return (
    <PressableScale
      onPress={onPress}
      activeScale={0.99}
      accessibilityLabel={`${label}: ${value}. Tap to change`}
      style={[styles.row, divider && styles.divider]}
    >
      <AppText size={14} color="textMuted">
        {label}
      </AppText>
      <View style={styles.value}>
        <AppText size={15} weight="semibold" align="right" style={styles.valueText}>
          {value}
        </AppText>
        <Icon name="chevronDown" size={16} color="text" strokeWidth={2} />
      </View>
    </PressableScale>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: s(12), paddingVertical: s(13), paddingHorizontal: s(16) },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  value: { flexDirection: 'row', alignItems: 'center', gap: s(6), flexShrink: 1 },
  valueText: { flexShrink: 1 },
}));
