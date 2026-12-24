import { View } from 'react-native';
import { AppText, Icon, Section } from '../../../components/common';
import { PersonMeasurementCard } from '../../../components/orders';
import type { OrderMeasurements as Measurements } from '../../../contract';
import { brand, createStyles } from '../../../theme';

type Props = { measurements: Measurements; animateIndex?: number; onOpenProfile: () => void };

/** "Your measurements" on Track order — what the tailor took at the home visit, one card per person (read-only). */
export function OrderMeasurements({ measurements, animateIndex, onOpenProfile }: Props) {
  const styles = useStyles();
  return (
    <Section variant="order" title="Your measurements" actionLabel="My measurements" onActionPress={onOpenProfile} animateIndex={animateIndex}>
      <View style={styles.caption}>
        <Icon name="ruler" size={15} color={brand.magenta} strokeWidth={2} />
        <AppText size={13} color={brand.textMuted} style={styles.flex}>
          {`Taken by ${measurements.takenBy} · ${measurements.takenOn}`}
        </AppText>
      </View>
      <View style={styles.list}>
        {measurements.people.map(p => (
          <PersonMeasurementCard key={p.person} measurement={p} />
        ))}
      </View>
    </Section>
  );
}

const useStyles = createStyles(({ s }) => ({
  caption: { flexDirection: 'row', alignItems: 'center', gap: s(6), marginTop: -s(4), marginBottom: s(12) },
  flex: { flex: 1 },
  list: { gap: s(10) },
}));
