import { View, type StyleProp, type ViewStyle } from 'react-native';
import { brand, createStyles, type ColorToken, type FontWeight } from '../../theme';
import { AppText } from '../common';

export type KeyValueRowProps = {
  label: string;
  value: string;
  valueColor?: ColorToken | (string & {});
  valueWeight?: FontWeight;
  /** Font size of both sides (default 14.5). */
  size?: number;
  style?: StyleProp<ViewStyle>;
};

/** "Label ........ value" line used in bills and receipts (design: 14.5px, 6px vertical padding). */
export function KeyValueRow({ label, value, valueColor = brand.text, valueWeight = 'semibold', size = 14.5, style }: KeyValueRowProps) {
  const styles = useStyles();
  return (
    <View style={[styles.row, style]}>
      <AppText size={size} color={brand.textMuted} style={styles.label}>
        {label}
      </AppText>
      <AppText size={size} weight={valueWeight} color={valueColor} align="right" style={styles.value}>
        {value}
      </AppText>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: s(12), paddingVertical: s(6) },
  label: { flexShrink: 1 },
  value: { flexShrink: 1 },
}));
