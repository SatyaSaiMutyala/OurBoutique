import { View } from 'react-native';
import { colors, createStyles } from '../../../theme';
import { AppText, Avatar, PressableScale } from '../../../components/common';
import type { OrderItem } from '../../../types/models';

type Props = { item: OrderItem; verified: boolean; onToggle: () => void };

/** Person · measurements · "✓ Verified" / "Tap to verify" toggle. */
export function MeasurementCheckRow({ item, verified, onToggle }: Props) {
  const styles = useStyles();
  return (
    <PressableScale
      onPress={onToggle}
      activeScale={0.99}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: verified }}
      accessibilityLabel={`${item.person} measurements, ${verified ? 'verified' : 'tap to verify'}`}
      style={styles.row}
    >
      <Avatar source={item.personAvatar} size={40} />
      <View style={styles.text}>
        <AppText size={14.5} weight="bold">
          {item.person}
        </AppText>
        <AppText size={12.5} color="textMuted">
          {item.measurements}
        </AppText>
      </View>
      <View style={[styles.chip, { backgroundColor: verified ? colors.successTint : colors.tintPink }]}>
        <AppText size={12} weight="bold" color={verified ? 'success' : 'primary'}>
          {verified ? '✓ Verified' : 'Tap to verify'}
        </AppText>
      </View>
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
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  text: { flex: 1 },
  chip: { paddingVertical: s(5), paddingHorizontal: s(10), borderRadius: s(14) },
}));
