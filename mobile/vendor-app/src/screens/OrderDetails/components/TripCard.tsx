import { View } from 'react-native';
import { AppText, Button, Icon, Section } from '../../../components/common';
import { TRIP_LABEL } from '../../../contract';
import { colors, createStyles } from '../../../theme';
import type { VendorOrder } from '../../../types/models';

type Props = { order: VendorOrder; busy: boolean; onStart: () => void; onOpen: () => void };

/**
 * The live trip on the order page: "Start trip" when the boutique sets off (to her home for the visit,
 * or with the finished order), then "Open trip map" while it is on the way. Only when a trip can be made.
 */
export function TripCard({ order, busy, onStart, onOpen }: Props) {
  const styles = useStyles();
  const kind = order.tripKind;
  const open = !!order.trip && !order.trip.endedAt;
  if (!kind && !open) return null;
  const first = order.customer.firstName;
  const label = TRIP_LABEL[order.trip?.kind ?? kind ?? 'visit'];

  return (
    <Section animateIndex={1} padded={false} style={styles.root}>
      <View style={styles.row}>
        <View style={styles.icon}>
          <Icon name="navigation" size={18} color="primary" strokeWidth={2.2} />
        </View>
        <View style={styles.grow}>
          <AppText size={15} weight="bold">
            {open ? label.going : 'Live location'}
          </AppText>
          <AppText size={12.5} color="textMuted">
            {open ? `${first} can see you on the map. Tap Reached at her door.` : `Start when you leave, so ${first} can follow you on the map until you reach.`}
          </AppText>
        </View>
      </View>
      {open ? (
        <Button title="Open trip map" variant="soft" iconLeft="mapPin" onPress={onOpen} />
      ) : (
        <Button title={label.start} variant="soft" iconLeft="navigation" loading={busy} onPress={onStart} />
      )}
    </Section>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { paddingVertical: s(14), paddingHorizontal: s(16), gap: s(12) },
  row: { flexDirection: 'row', alignItems: 'center', gap: s(10) },
  icon: { width: s(38), height: s(38), borderRadius: s(19), alignItems: 'center', justifyContent: 'center', backgroundColor: colors.tintPink },
  grow: { flex: 1, minWidth: 0 },
}));
