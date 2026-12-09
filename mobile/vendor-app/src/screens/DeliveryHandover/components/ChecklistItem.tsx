import { View } from 'react-native';
import { AppText, Icon, PressableScale } from '../../../components/common';
import { PopIn } from '../../../components/animations';
import { colors, createStyles } from '../../../theme';

type Props = { label: string; checked: boolean; disabled?: boolean; onToggle: () => void };

/** Packing checklist row (design 15): 22px rounded box that pops in green when ticked. */
export function ChecklistItem({ label, checked, disabled, onToggle }: Props) {
  const styles = useStyles();
  return (
    <PressableScale
      onPress={onToggle}
      disabled={disabled}
      activeScale={0.99}
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked, disabled: !!disabled }}
      style={styles.row}
    >
      <View style={[styles.box, styles.empty]}>
        {checked ? (
          <PopIn style={[styles.box, styles.checked]}>
            <Icon name="check" size={13} color="white" strokeWidth={3} />
          </PopIn>
        ) : null}
      </View>
      <AppText size={14.5} style={styles.label}>
        {label}
      </AppText>
    </PressableScale>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(12),
    paddingVertical: s(10),
    paddingHorizontal: s(16),
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  box: { width: s(22), height: s(22), borderRadius: s(6), alignItems: 'center', justifyContent: 'center' },
  empty: { borderWidth: 1.5, borderColor: colors.borderMuted, backgroundColor: colors.white },
  checked: { position: 'absolute', top: -1.5, left: -1.5, backgroundColor: colors.success },
  label: { flex: 1 },
}));
