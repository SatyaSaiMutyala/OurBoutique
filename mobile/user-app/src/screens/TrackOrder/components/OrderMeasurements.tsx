import { useState } from 'react';
import { View } from 'react-native';
import { AppText, Section } from '../../../components/common';
import { PersonMeasurementCard } from '../../../components/orders';
import type { OrderMeasurements as Measurements } from '../../../contract';
import { createStyles } from '../../../theme';

type Props = { measurements: Measurements; animateIndex?: number };

/**
 * "Your measurements" on Track order — what the tailor took at the home visit (read-only).
 * Collapsed: one summary line per person; "Show all" lists every field.
 */
export function OrderMeasurements({ measurements, animateIndex }: Props) {
  const styles = useStyles();
  const [expanded, setExpanded] = useState(false);
  return (
    <Section
      title="Your measurements"
      actionLabel={expanded ? 'Hide' : 'Show all'}
      onActionPress={() => setExpanded(v => !v)}
      animateIndex={animateIndex}
    >
      <AppText size={12.5} color="textMuted" style={styles.caption}>
        {`Taken by ${measurements.takenBy} · ${measurements.takenOn}`}
      </AppText>
      <View style={styles.list}>
        {measurements.people.map(p => (
          <PersonMeasurementCard key={p.person} measurement={p} expanded={expanded} />
        ))}
      </View>
    </Section>
  );
}

const useStyles = createStyles(({ s }) => ({
  caption: { marginTop: -s(6), marginBottom: s(10) },
  list: { gap: s(10) },
}));
