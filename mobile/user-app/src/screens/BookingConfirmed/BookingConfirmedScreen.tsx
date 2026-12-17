import { useCallback, useEffect } from 'react';
import { BackHandler, Share, View } from 'react-native';
import { Button, InfoBanner } from '../../components/common';
import { FadeInUp } from '../../components/animations';
import { ResponsiveContainer, Screen, StickyFooter } from '../../components/layout';
import { useSnackbar } from '../../components/feedback';
import { KeyValueRow, SuccessHero, VisitCodeCard } from '../../components/orders';
import { bookingSummaryRows } from '../../data/payments';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { useAccount, useOrder } from '../../store';
import { colors, createStyles } from '../../theme';
import { orderStage } from '../../utils/orders';
import { BookingActions, type BookingAction } from './components/BookingActions';

/** Booking is free — nothing is charged here. The tailor measures everyone at the home visit; payment happens after that. */
export default function BookingConfirmedScreen({ navigation, route }: RootStackScreenProps<'BookingConfirmed'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const order = useOrder(route.params.orderId);
  const { profile } = useAccount();
  const visit = `${order.visit.date}, ${order.visit.time}`;
  // Free booking starts as a request; the hero switches to "Booking confirmed" once the boutique accepts.
  const awaiting = orderStage(order) === 'requested';

  // The booking is placed — never step "back" into the booking form.
  const goHome = useCallback(() => navigation.reset({ index: 0, routes: [{ name: Routes.MainTabs }] }), [navigation]);
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      goHome();
      return true;
    });
    return () => sub.remove();
  }, [goHome]);

  const trackOrder = () =>
    navigation.reset({
      index: 1,
      routes: [{ name: Routes.MainTabs }, { name: Routes.TrackOrder, params: { orderId: order.id } }],
    });

  const actions: BookingAction[] = [
    {
      key: 'share',
      label: 'Share',
      icon: 'send',
      onPress: () =>
        Share.share({
          message: `My ${order.boutique} booking #${order.id} ${awaiting ? 'request is sent' : 'is confirmed'} · Home visit ${visit}`,
        }).catch(() =>
          showSnackbar({ message: 'Could not open share sheet', type: 'error' }),
        ),
    },
    {
      key: 'receipt',
      label: 'Receipt',
      icon: 'download',
      onPress: () => showSnackbar({ message: `Booking receipt sent to ${profile.email}`, type: 'success' }),
    },
    {
      key: 'calendar',
      label: 'Add to\ncalendar',
      icon: 'calendar',
      onPress: () => showSnackbar({ message: `Home visit added · ${visit}`, type: 'success' }),
    },
    { key: 'chat', label: 'Help', icon: 'messageCircle', onPress: () => navigation.navigate(Routes.Help, { orderId: order.id }) },
  ];

  return (
    <Screen
      constrain={false}
      footer={
        <StickyFooter>
          <Button title="Track Order" onPress={trackOrder} />
        </StickyFooter>
      }
    >
      <SuccessHero
        title={awaiting ? 'Booking request sent' : 'Booking confirmed'}
        amount="Free"
        caption={
          awaiting
            ? `Waiting for ${order.boutique} to accept — usually under 15 minutes`
            : `${order.boutique} · tailor visits ${visit}`
        }
        height={292}
      />
      <FadeInUp index={3}>
        <InfoBanner
          tone="promo"
          icon="shieldCheck"
          message="No payment now. Your tailor measures you at the home visit, then you pay the final bill to start stitching."
        />
      </FadeInUp>
      <ResponsiveContainer>
        <FadeInUp index={4} style={styles.receipt}>
          {bookingSummaryRows(order).map(row => (
            <KeyValueRow key={row.label} label={row.label} value={row.value} />
          ))}
        </FadeInUp>
        <FadeInUp index={5}>
          <View style={styles.gap}>
            <VisitCodeCard code={order.visit.code} onCopy={() => showSnackbar({ message: `Visit code ${order.visit.code} — share it only with your tailor at the door`, type: 'info' })} />
          </View>
        </FadeInUp>
        <FadeInUp index={6}>
          <BookingActions actions={actions} />
        </FadeInUp>
      </ResponsiveContainer>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  receipt: { backgroundColor: colors.surface, paddingVertical: s(4), paddingHorizontal: s(16), marginTop: s(8) },
  gap: { marginTop: s(8) },
}));
