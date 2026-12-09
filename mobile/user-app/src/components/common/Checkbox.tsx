import { View } from 'react-native';
import { colors, createStyles } from '../../theme';
import { Icon } from './Icon';
import { AppText } from './AppText';
import { PressableScale } from './PressableScale';

export type CheckboxProps = {
  checked: boolean;
  onChange?: (checked: boolean) => void;
  label?: string;
};

/** Green rounded checkbox with optional label (design: Confirm delivery checklist). */
export function Checkbox({ checked, onChange, label }: CheckboxProps) {
  const styles = useStyles();
  return (
    <PressableScale
      onPress={() => onChange?.(!checked)}
      disabled={!onChange}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      style={styles.row}
    >
      <View style={[styles.box, checked ? styles.checked : styles.unchecked]}>
        {checked && <Icon name="check" size={14} color="white" strokeWidth={3} />}
      </View>
      {label ? (
        <AppText size={15} color="textBody">
          {label}
        </AppText>
      ) : null}
    </PressableScale>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: s(12) },
  box: { width: s(22), height: s(22), borderRadius: s(5), alignItems: 'center', justifyContent: 'center' },
  checked: { backgroundColor: colors.success },
  unchecked: { borderWidth: 1.5, borderColor: colors.borderMuted, backgroundColor: colors.white },
}));
