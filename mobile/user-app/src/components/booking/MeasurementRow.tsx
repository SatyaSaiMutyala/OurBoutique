import { View, type StyleProp, type ViewStyle } from 'react-native';
import { AppText, QuantityStepper } from '../common';
import { colors, createStyles } from '../../theme';

export type MeasurementRowProps = {
  label: string;
  /** Value in inches. */
  value: number;
  onChange: (value: number) => void;
  step?: number;
  min?: number;
  max?: number;
  style?: StyleProp<ViewStyle>;
};

const formatInches = (v: number) => `${v}"`;

/** "Bust / Chest   − 36" +" row of the measurements form. */
export function MeasurementRow({ label, value, onChange, step = 0.5, min = 1, max = 80, style }: MeasurementRowProps) {
  const styles = useStyles();
  return (
    <View style={[styles.row, style]}>
      <AppText size={15} style={styles.label}>
        {label}
      </AppText>
      <QuantityStepper
        value={value}
        onChange={onChange}
        step={step}
        min={min}
        max={max}
        format={formatInches}
        variant="soft"
        accessibilityLabel={label}
      />
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(12),
    paddingVertical: s(9),
    paddingHorizontal: s(16),
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  label: { flex: 1 },
}));
