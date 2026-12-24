import { View } from 'react-native';
import { FadeInUp } from '../../../components/animations';
import { AppText, IconTile, PressableScale, type IconName } from '../../../components/common';
import { brand, createStyles } from '../../../theme';

export type BookingAction = { key: string; label: string; accessibilityLabel?: string; icon: IconName; onPress: () => void };

/** Share / Details / Add to calendar / Chat tiles under the receipt. */
export function BookingActions({ actions }: { actions: BookingAction[] }) {
  const styles = useStyles();
  return (
    <View style={styles.root}>
      {actions.map((a, i) => (
        <FadeInUp key={a.key} index={i + 1} style={styles.cell}>
          <PressableScale onPress={a.onPress} accessibilityLabel={a.accessibilityLabel ?? a.label} style={styles.action}>
            <IconTile icon={a.icon} size={50} radius={16} iconSize={24} tint={brand.chipTile} iconColor={brand.plum} />
            <AppText size={12} weight="semibold" color={brand.text} align="center" lineHeight={14.4}>
              {a.label}
            </AppText>
          </PressableScale>
        </FadeInUp>
      ))}
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: {
    flexDirection: 'row',
    marginTop: s(12),
    paddingVertical: s(14),
    paddingHorizontal: s(6),
    borderRadius: s(16),
    borderWidth: 1,
    borderColor: brand.cardBorder,
    backgroundColor: brand.lavenderCard,
  },
  cell: { flex: 1 },
  action: { alignItems: 'center', gap: s(7) },
}));
