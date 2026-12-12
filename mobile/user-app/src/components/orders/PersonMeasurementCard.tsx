import { View, type StyleProp, type ViewStyle } from 'react-native';
import { measurementRows, measurementSummary, type PersonMeasurement } from '../../contract';
import { colors, createStyles } from '../../theme';
import { AppText } from '../common';
import { KeyValueRow } from './KeyValueRow';

export type PersonMeasurementCardProps = {
  measurement: PersonMeasurement;
  /** Line under the name ("Taken by Lakshmi Devi at your home visit on …"). Defaults to the short summary. */
  caption?: string;
  /** Show every field (default) or only the "Bust · Waist · Hip" summary. */
  expanded?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * One person's measurements as taken by the tailor — read-only.
 * Name with initial bubble, a caption, then the contract's `measurementRows` (inches).
 */
export function PersonMeasurementCard({ measurement, caption, expanded = true, style }: PersonMeasurementCardProps) {
  const styles = useStyles();
  const { person, values } = measurement;
  const summary = measurementSummary(values);

  return (
    <View style={[styles.card, style]} accessibilityLabel={`${person}'s measurements`}>
      <View style={styles.head}>
        <View style={styles.initial}>
          <AppText size={15} weight="bold" color="primary">
            {person.trim().charAt(0).toUpperCase()}
          </AppText>
        </View>
        <View style={styles.text}>
          <AppText size={15} weight="bold" numberOfLines={1}>
            {person}
          </AppText>
          <AppText size={12.5} color="textMuted">
            {caption ?? summary}
          </AppText>
        </View>
      </View>
      {expanded ? (
        <View style={styles.rows}>
          {measurementRows(values).map(row => (
            <KeyValueRow key={row.label} label={row.label} value={row.value} style={styles.row} />
          ))}
        </View>
      ) : caption ? (
        <AppText size={13} weight="semibold" color="textBody" style={styles.summary}>
          {summary}
        </AppText>
      ) : null}
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: s(14),
    backgroundColor: colors.surface,
    paddingVertical: s(12),
    paddingHorizontal: s(14),
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: s(12) },
  initial: {
    width: s(38),
    height: s(38),
    borderRadius: s(19),
    backgroundColor: colors.tintPink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, minWidth: 0 },
  rows: { marginTop: s(8), borderTopWidth: 1, borderTopColor: colors.border, paddingTop: s(4) },
  row: { paddingVertical: s(5) },
  summary: { marginTop: s(8) },
}));
