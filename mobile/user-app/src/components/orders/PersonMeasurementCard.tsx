import { View } from 'react-native';
import { measurementRows, type PersonMeasurement } from '../../contract';
import { brand, createStyles } from '../../theme';
import { AppText } from '../common';

/** One person's measurements as taken by the tailor — read-only (contract `measurementRows`, inches). */
export function PersonMeasurementCard({ measurement }: { measurement: PersonMeasurement }) {
  const styles = useStyles();
  const { person, values } = measurement;
  return (
    <View style={styles.card} accessibilityLabel={`${person}'s measurements`}>
      <AppText family="serif" size={16} weight="bold" color={brand.heading}>
        {person}
      </AppText>
      <View style={styles.rows}>
        {measurementRows(values).map(row => (
          <View key={row.label} style={styles.row}>
            <AppText size={13} color={brand.textMuted}>
              {row.label}
            </AppText>
            <AppText size={13} weight="bold" color={brand.plum} align="right">
              {row.value}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  card: { paddingVertical: s(12), paddingHorizontal: s(14), borderRadius: s(14), borderWidth: 1, borderColor: brand.cardBorder, backgroundColor: brand.lavenderCard },
  rows: { marginTop: s(8), gap: s(5) },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: s(12) },
}));
