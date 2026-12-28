import { useCallback, useEffect } from 'react';
import { BackHandler, Share, View } from 'react-native';
import { FadeInUp } from '../../components/animations';
import { PillButton } from '../../components/brand';
import { InfoBanner } from '../../components/common';
import { useSnackbar } from '../../components/feedback';
import { AppHeader, Screen, StickyFooter } from '../../components/layout';
import { KeyValueRow, SuccessHero, VisitCodeCard, withOrder } from '../../components/orders';
import { bookingSummaryRows } from '../../data/payments';
import { ADVANCE_PCT } from '../../contract';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import type { Order } from '../../types/models';
import { brand, createStyles } from '../../theme';
import { openLink, orderChatUrl } from '../../utils/contact';
import { orderStage } from '../../utils/orders';
import { BookingActions, type BookingAction } from './components/BookingActions';

/** Booking is free — nothing is charged here. The tailor measures everyone at the home visit; payment happens after that. */
function BookingConfirmedContent({ navigation, order }: RootStackScreenProps<'BookingConfirmed'> & { order: Order }) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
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
    navigation.reset({ index: 1, routes: [{ name: Routes.MainTabs }, { name: Routes.TrackOrder, params: { orderId: order.id } }] });

  const share = (message: string) =>
    Share.share({ message }).catch(() => showSnackbar({ message: 'Could not open share sheet', type: 'error' }));

  const rows = bookingSummaryRows(order);
  const actions: BookingAction[] = [
    {
      key: 'share',
      label: 'Share',
      icon: 'send',
      onPress: () => share(`My ${order.boutique} booking #${order.id} ${awaiting ? 'request is sent' : 'is confirmed'} · Home visit ${visit}`),
    },
    {
      key: 'receipt',
      label: 'Details',
      accessibilityLabel: 'Save booking details',
      icon: 'download',
      onPress: () => share([`${order.boutique} · My Style Boutique`, ...rows.map(r => `${r.label}: ${r.value}`)].join('\n')),
    },
    {
      key: 'calendar',
      label: 'Add to\ncalendar',
      accessibilityLabel: 'Add to calendar',
      icon: 'calendar',
      onPress: () => showSnackbar({ message: `Home visit added · ${visit}`, type: 'success' }),
    },
    {
      key: 'chat',
      label: 'Chat',
      accessibilityLabel: `Chat with ${order.boutique} on WhatsApp`,
      icon: 'messageCircle',
      onPress: () => openLink(orderChatUrl(order), () => showSnackbar({ message: 'Could not open WhatsApp', type: 'error' })),
    },
  ];

  return (
    <Screen
      gutter
      header={<AppHeader />}
      footer={
        <StickyFooter>
          <PillButton title="Track Order" fullWidth size="lg" onPress={trackOrder} />
        </StickyFooter>
      }
    >
      <SuccessHero
        title={awaiting ? 'Booking request sent' : 'Booking confirmed'}
        amount="Free"
        caption={awaiting ? `Waiting for ${order.boutique} to accept — usually under 15 minutes` : `${order.boutique} · tailor visits ${visit}`}
        onClose={goHome}
      />
      <FadeInUp index={3}>
        <InfoBanner
          tone="promo"
          icon="shieldCheck"
          message={`No payment now. The tailor takes your measurements at the visit, then you pay ${ADVANCE_PCT}% of the final bill to start stitching — the rest at delivery.`}
          style={styles.gap}
        />
      </FadeInUp>
      <FadeInUp index={4} style={styles.receipt}>
        {rows.map(row => (
          <KeyValueRow key={row.label} label={row.label} value={row.value} />
        ))}
      </FadeInUp>
      <FadeInUp index={5}>
        <View style={styles.gap}>
          <VisitCodeCard
            code={order.visit.code}
            onCopy={() => showSnackbar({ message: `Visit code ${order.visit.code} — share it only with your tailor at the door`, type: 'info' })}
          />
        </View>
      </FadeInUp>
      <FadeInUp index={6}>
        <BookingActions actions={actions} />
      </FadeInUp>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  gap: { marginTop: s(12) },
  receipt: {
    marginTop: s(12),
    paddingVertical: s(6),
    paddingHorizontal: s(14),
    borderRadius: s(16),
    borderWidth: 1,
    borderColor: brand.cardBorder,
    backgroundColor: brand.lavenderCard,
  },
}));

/** Waits for the order (her list loads after login) before showing it. */
export default withOrder(BookingConfirmedContent);
