/**
 * The trip: the map edge to edge (TripMap), and under it who and where, how far, and "Reached".
 *
 * "Reached" is geofenced: it works within 200 m of her pin (ARRIVE_RADIUS_M), from the phone's live
 * GPS, allowing up to 50 m of the phone's own uncertainty. A boutique that could mark arrival from
 * anywhere could tell her "at your door" from anywhere. Until then a line says how far it still is, so
 * the limit is never a surprise. The server checks the same distance again. An address without a pin
 * has nothing to measure against, so the button always works there.
 */
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { AppText, Button, Icon, PressableScale } from '../../components/common';
import { GradientHeader, Screen, StickyFooter } from '../../components/layout';
import { withOrder } from '../../components/orders';
import { TripMap } from '../../components/trip';
import { canMarkReached, distanceLabel, metresToDoor, TRIP_LABEL } from '../../contract';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { useLiveFix } from '../../services/trip/useLiveFix';
import { useTripActions } from '../../services/trip/useTripActions';
import { colors } from '../../theme';
import type { VendorOrder } from '../../types/models';

const confirm = (title: string, message: string, yes: string) =>
  new Promise<boolean>(resolve => {
    Alert.alert(title, message, [
      { text: 'Not yet', style: 'cancel', onPress: () => resolve(false) },
      { text: yes, onPress: () => resolve(true) },
    ]);
  });

function TripContent({ navigation, order }: RootStackScreenProps<'Trip'> & { order: VendorOrder }) {
  const { startTrip, reachTrip, stopTrip, navigate, busy } = useTripActions();
  const { fix, denied } = useLiveFix(true);
  const [sheet, setSheet] = useState(0);

  const first = order.customer.firstName;
  const open = !!order.trip && !order.trip.endedAt;
  const kind = order.trip?.kind ?? order.tripKind ?? 'visit';
  const door = order.pin ?? null;
  const away = metresToDoor(fix, door);
  const near = canMarkReached(fix, door);

  const reached = async () => {
    const message = kind === 'visit' ? `${first} will be told you’re at the door. Then check her visit code.` : `${first} will be told you’re at the door with her order.`;
    if (!(await confirm('Have you reached?', message, 'Yes, I’m here'))) return;
    if (!(await reachTrip(order.id, fix))) return;
    if (kind === 'visit') navigation.replace(Routes.VerifyVisitCode, { orderId: order.id });
    else navigation.goBack();
  };

  const end = async () => {
    if (!(await confirm('End this trip?', `${first} stops seeing you on the map.`, 'End trip'))) return;
    if (await stopTrip(order.id)) navigation.goBack();
  };

  const status = (() => {
    if (!open) return { icon: 'navigation' as const, title: order.tripKind ? 'Not on the way yet' : 'This trip has ended', note: order.tripKind ? `Start when you leave, so ${first} can follow you on the map.` : 'Location sharing has stopped.' };
    if (denied) return { icon: 'mapPin' as const, title: 'Allow location to mark Reached', note: 'Turn on location for OurBoutique Partner in Settings. “Reached” works within 200 m of the address.' };
    if (!door) return { icon: 'mapPin' as const, title: 'No map pin for this address', note: 'Use Navigate for directions. Tap Reached at the door.' };
    if (away == null) return { icon: 'loader' as const, title: 'Finding your location…', note: '“Reached” works within 200 m of the address.' };
    if (near) return { icon: 'check' as const, title: 'You’re at the address', note: `Tap Reached so ${first} knows.` };
    return { icon: 'navigation' as const, title: `${distanceLabel(away)} from ${first}`, note: '“Reached” works when you are within 200 m of the address.' };
  })();

  return (
    <Screen
      scroll={false}
      constrain={false}
      header={<GradientHeader title={open ? TRIP_LABEL[kind].going : `Trip · #${order.id}`} subtitle={`${order.customer.name} · ${order.area}`} showBack />}
      footer={
        <StickyFooter>
          {open ? (
            <Button title="Reached" iconLeft="check" disabled={!near || busy} loading={busy} onPress={reached} />
          ) : order.tripKind ? (
            <Button title={TRIP_LABEL[order.tripKind].start} iconLeft="navigation" loading={busy} onPress={() => startTrip(order.id)} />
          ) : (
            <Button title="Back to the order" variant="outline" onPress={() => navigation.goBack()} />
          )}
        </StickyFooter>
      }
    >
      <View style={styles.stage}>
        <TripMap door={door} me={open || order.tripKind ? fix : null} label={`${first}’s home`} area={order.area} bottom={sheet} onNavigate={() => navigate(order)} />
        <View style={styles.sheet} onLayout={e => setSheet(Math.round(e.nativeEvent.layout.height))}>
          <View style={styles.row}>
            <View style={styles.icon}>
              <Icon name={status.icon} size={18} color="primary" strokeWidth={2.2} />
            </View>
            <View style={styles.grow}>
              <AppText size={15} weight="bold">
                {status.title}
              </AppText>
              <AppText size={12.5} color="textMuted">
                {status.note}
              </AppText>
            </View>
          </View>
          <AppText size={12.5} color="textBody" numberOfLines={2} style={styles.address}>
            {order.address}
          </AppText>
          {open ? (
            <PressableScale onPress={end} accessibilityRole="button" accessibilityLabel="End trip" hitSlop={8} style={styles.end}>
              <AppText size={13} weight="bold" color="accentDark">
                End trip without reaching
              </AppText>
            </PressableScale>
          ) : null}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stage: { flex: 1, backgroundColor: colors.surfaceMuted },
  sheet: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 14,
    gap: 8,
    shadowColor: '#2B1630',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 14,
    elevation: 8,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  icon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.tintPink },
  grow: { flex: 1, minWidth: 0 },
  address: { marginLeft: 48 },
  end: { alignSelf: 'flex-start', marginLeft: 48, paddingVertical: 2 },
});

/** Waits for the order (the boutique's list loads after login) before showing it. */
export default withOrder(TripContent);
