import { View } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText, Avatar, Button, PressableScale, Section } from '../../components/common';
import { Screen, StickyFooter } from '../../components/layout';
import { useSnackbar } from '../../components/feedback';
import { ActionButton, KeyValueRow } from '../../components/orders';
import { useOrder, useOrders } from '../../store';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { STAGE_LABELS, formatINR, orderExtras, orderValue } from '../../utils';
import { RequestHero } from './components';
import { ADVANCE_PCT } from '../../contract';
import type { VendorOrder } from '../../types/models';

/** New order request (design 09): countdown, customer, visit & items, Reject / Accept. */
/** "Basic Design" / "Custom / Bridal Design (quote at visit)" for every item. */
function designLevels(order: VendorOrder) {
  const names = order.items.map(i => (i.design ? `${i.design.name}${i.design.kind === 'quote' ? ' · you quote at visit' : ''}` : 'Basic Design'));
  return [...new Set(names)].join(' + ');
}

export default function IncomingOrderScreen({ navigation, route }: RootStackScreenProps<'IncomingOrder'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { acceptOrder, rejectOrder } = useOrders();
  const order = useOrder(route.params?.orderId);
  const { customer } = order;
  const isRequest = order.stage === 'request';
  const hasHomeVisit = orderExtras(order).some(e => /home visit/i.test(e.label));

  const close = () => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate(Routes.MainTabs));

  const notOpen = () =>
    showSnackbar({ message: `This request is no longer open · ${STAGE_LABELS[order.stage].toLowerCase()}`, type: 'error' });

  const reject = () => {
    if (!rejectOrder(order.id)) return notOpen();
    showSnackbar({ message: `Request from ${customer.firstName} rejected`, type: 'info' });
    close();
  };

  const accept = () => {
    if (!acceptOrder(order.id)) return notOpen();
    navigation.replace(Routes.OrderDetails, { orderId: order.id });
  };

  const footer = (
    <StickyFooter style={styles.footer}>
      {isRequest ? (
        <View style={styles.actions}>
          <PressableScale onPress={reject} accessibilityLabel="Reject" style={styles.reject}>
            <AppText size={16} weight="bold" color="accentDark">
              Reject
            </AppText>
          </PressableScale>
          <ActionButton title="Accept order" tone="success" icon="check" height={56} onPress={accept} style={styles.accept} />
        </View>
      ) : (
        <Button title="View order" onPress={() => navigation.replace(Routes.OrderDetails, { orderId: order.id })} />
      )}
    </StickyFooter>
  );

  return (
    <Screen
      header={
        <RequestHero
          badge={isRequest ? 'NEW REQUEST' : STAGE_LABELS[order.stage].toUpperCase()}
          respondMins={isRequest ? order.respondMins : undefined}
          price={formatINR(orderValue(order))}
          summary={`${order.title}${hasHomeVisit ? ' + home visit' : ''} · ${order.speedLabel}`}
          onClose={close}
        />
      }
      footer={footer}
    >
      <Section first animateIndex={2} padded={false} style={styles.customer}>
        <View style={styles.customerRow}>
          <Avatar source={customer.avatar} size={48} />
          <View style={styles.grow}>
            <AppText size={16} weight="bold">
              {customer.name}
            </AppText>
            <AppText size={12.5} color="textMuted">
              {`${customer.rating}★ customer · ${customer.pastOrders} past orders`}
            </AppText>
          </View>
          <View style={styles.distance}>
            <AppText size={15} weight="bold" align="right">
              {`${order.distanceKm} km`}
            </AppText>
            <AppText size={12} color="textMuted" align="right">
              {order.area}
            </AppText>
          </View>
        </View>
      </Section>

      <Section animateIndex={3} padded={false} style={styles.details}>
        <KeyValueRow label="Home visit" value={`${order.visit.date} · ${order.visit.time}`} />
        <KeyValueRow label="Items" value={order.items.map(i => `${i.name} (${i.person})`).join(' + ')} />
        <KeyValueRow label="Design level" value={designLevels(order)} />
        <KeyValueRow label="Design" value={order.design} />
        <KeyValueRow label="Measurements" value="Taken at home visit" />
        <KeyValueRow label="Payment" value={`${ADVANCE_PCT}% after measurements · rest at delivery`} valueColor="success" />
      </Section>

      {order.referencePhoto || order.note ? (
        <Section animateIndex={4} padded={false} style={styles.reference}>
          <View style={styles.referenceRow}>
            {order.referencePhoto ? <Avatar source={order.referencePhoto} size={54} radius={10} /> : null}
            <View style={styles.grow}>
              {order.referencePhoto ? (
                <AppText size={13} weight="bold">
                  Reference photo attached
                </AppText>
              ) : null}
              {order.note ? (
                <AppText size={13} color="textBody">
                  {`“${order.note}”`}
                </AppText>
              ) : null}
            </View>
          </View>
        </Section>
      ) : null}
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  footer: { shadowOpacity: 0, elevation: 0 },
  actions: { flexDirection: 'row', gap: s(10) },
  reject: {
    width: s(110),
    height: s(56),
    borderRadius: s(12),
    borderWidth: 1.5,
    borderColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accept: { flex: 1 },
  customer: { paddingVertical: s(14), paddingHorizontal: s(16) },
  customerRow: { flexDirection: 'row', alignItems: 'center', gap: s(12) },
  grow: { flex: 1 },
  distance: { alignItems: 'flex-end' },
  details: { paddingVertical: s(6), paddingHorizontal: s(16) },
  reference: { paddingVertical: s(12), paddingHorizontal: s(16) },
  referenceRow: { flexDirection: 'row', alignItems: 'center', gap: s(10) },
}));
