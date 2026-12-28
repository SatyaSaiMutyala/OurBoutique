import { useState } from 'react';
import { View } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText, Avatar, Button, Chip, PressableScale, Section } from '../../components/common';
import { Screen, StickyFooter } from '../../components/layout';
import { useSnackbar } from '../../components/feedback';
import { ActionButton, DepositNotice, KeyValueRow, withOrder } from '../../components/orders';
import { useOrders } from '../../store';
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

function IncomingOrderContent({ navigation, order }: RootStackScreenProps<'IncomingOrder'> & { order: VendorOrder }) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { acceptOrder, rejectOrder } = useOrders();
  const { customer } = order;
  const isRequest = order.stage === 'request';
  const hasHomeVisit = orderExtras(order).some(e => /home visit/i.test(e.label));

  const close = () => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate(Routes.MainTabs));

  const notOpen = () =>
    showSnackbar({ message: `This request is no longer open · ${STAGE_LABELS[order.stage].toLowerCase()}`, type: 'error' });

  // Reject asks why first: the customer sees the reason.
  const [rejecting, setRejecting] = useState(false);
  const [sending, setSending] = useState(false);
  const send = async (call: () => Promise<boolean>) => {
    if (sending) return false;
    setSending(true);
    const ok = await call();
    setSending(false);
    return ok;
  };

  const reject = async (reason: string) => {
    if (!isRequest) return notOpen();
    // The server's reason shows when it can't be declined (already accepted, cancelled).
    if (!(await send(() => rejectOrder(order.id, reason)))) return;
    showSnackbar({ message: `Request from ${customer.firstName} rejected`, type: 'info' });
    close();
  };

  const accept = async () => {
    if (!isRequest) return notOpen();
    // The server's reason shows when it can't be accepted (security deposit due, cancelled meanwhile).
    if (!(await send(() => acceptOrder(order.id)))) return;
    navigation.replace(Routes.OrderDetails, { orderId: order.id });
  };

  const footer = (
    <StickyFooter style={styles.footer}>
      {isRequest && rejecting ? (
        <View style={styles.reasons}>
          <AppText size={14} weight="bold" accessibilityRole="header">
            {`Why can’t you take it? ${customer.firstName} sees this.`}
          </AppText>
          <View style={styles.reasonRow}>
            {REJECT_REASONS.map(r => (
              <Chip key={r} label={r} size="sm" onPress={() => reject(r)} />
            ))}
          </View>
          <Button title="Keep the request" variant="outline" onPress={() => setRejecting(false)} />
        </View>
      ) : isRequest ? (
        <View style={styles.reasons}>
          <DepositNotice />
          <View style={styles.actions}>
            <PressableScale onPress={() => setRejecting(true)} accessibilityLabel="Reject" style={styles.reject}>
              <AppText size={16} weight="bold" color="accentDark">
                Reject
              </AppText>
            </PressableScale>
            <ActionButton title="Accept order" tone="success" icon="check" height={56} onPress={accept} style={styles.accept} />
          </View>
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
              {customer.rating ? `${customer.rating}★ customer · ${customer.pastOrders} past orders` : customer.pastOrders ? `${customer.pastOrders} past orders with you` : 'First order with you'}
            </AppText>
          </View>
          <View style={styles.distance}>
            {order.distanceKm !== undefined ? (
              <AppText size={15} weight="bold" align="right">
                {`${order.distanceKm} km`}
              </AppText>
            ) : null}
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
  reasons: { gap: s(10) },
  reasonRow: { flexDirection: 'row', flexWrap: 'wrap', gap: s(8) },
  customer: { paddingVertical: s(14), paddingHorizontal: s(16) },
  customerRow: { flexDirection: 'row', alignItems: 'center', gap: s(12) },
  grow: { flex: 1 },
  distance: { alignItems: 'flex-end' },
  details: { paddingVertical: s(6), paddingHorizontal: s(16) },
  reference: { paddingVertical: s(12), paddingHorizontal: s(16) },
  referenceRow: { flexDirection: 'row', alignItems: 'center', gap: s(10) },
}));

/** Waits for the order (the boutique's list loads after login) before showing it. */
/** What the customer is told when the boutique can't take her request. */
const REJECT_REASONS = ['Fully booked on that day', 'Can’t visit that area', 'Can’t stitch this design'];

export default withOrder(IncomingOrderContent);
