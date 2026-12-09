import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { AppText, Button } from '../../components/common';
import { FadeInUp } from '../../components/animations';
import { useSnackbar } from '../../components/feedback';
import { GradientHeader, Screen, StickyFooter } from '../../components/layout';
import { partner } from '../../data/partner';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { useOrder, useOrders } from '../../store';
import { colors, createStyles } from '../../theme';
import type { DeliveredBy, VendorOrder } from '../../types/models';
import { STAGE_LABELS, customerPaysOf } from '../../utils/orders';
import { ChecklistItem } from './components/ChecklistItem';
import { DelivererOption } from './components/DelivererOption';
import { PaidCard } from './components/PaidCard';

/** First packing item, worded for the pieces in the order ("Both blouses ironed & tagged by name"). */
function ironedItem(order: VendorOrder) {
  const names = order.items.map(i => i.name.toLowerCase());
  if (names.length === 1) return `${order.items[0].name} ironed & tagged by name`;
  if (names.length === 2 && names[0] === names[1]) return `Both ${names[0]}s ironed & tagged by name`;
  return `All ${names.length} pieces ironed & tagged by name`;
}

/** Delivery handover (design 15): who delivers, payment status, packing checklist, confirmation request. */
export default function DeliveryHandoverScreen({ navigation, route }: RootStackScreenProps<'DeliveryHandover'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { requestDeliveryConfirmation } = useOrders();
  const order = useOrder(route.params.orderId);
  const firstName = order.customer.firstName;
  const waiting = order.stage === 'outForDelivery';

  const [by, setBy] = useState<DeliveredBy>(order.deliveredBy ?? 'partner');
  const checklist = useMemo(() => [ironedItem(order), 'Leftover fabric packed', 'Invoice printed'], [order]);
  const [checked, setChecked] = useState<boolean[]>(() => checklist.map(() => waiting));

  // Customer confirmed receipt in their app → celebrate.
  useEffect(() => {
    if (order.stage === 'delivered') navigation.replace(Routes.OrderDelivered, { orderId: order.id });
  }, [order.stage, order.id, navigation]);

  const deliverers: { key: DeliveredBy; label: string; sub: string; emoji: string }[] = [
    { key: 'self', label: 'Myself', sub: partner.ownerName.split(' ')[0], emoji: '👩' },
    { key: 'partner', label: 'Ramesh', sub: 'Delivery partner', emoji: '🛵' },
  ];

  const toggle = (i: number) => setChecked(prev => prev.map((c, j) => (j === i ? !c : c)));

  const onRequest = () => {
    if (!checked.every(Boolean)) {
      showSnackbar({ message: 'Complete the packing checklist', type: 'error' });
      return;
    }
    if (!requestDeliveryConfirmation(order.id, by)) {
      showSnackbar({ message: `Mark the order ready before handover · now ${STAGE_LABELS[order.stage].toLowerCase()}`, type: 'error' });
    }
  };

  return (
    <Screen
      header={<GradientHeader title="Delivery handover" subtitle={`#${order.id} · ${order.customer.name}`} />}
      footer={
        <StickyFooter>
          <View style={styles.footer}>
            {waiting ? (
              <View style={styles.waiting} accessibilityLiveRegion="polite">
                <ActivityIndicator size="small" color={colors.primary} />
                <AppText size={13.5} weight="semibold" color="textBody">
                  Waiting for {firstName} to confirm…
                </AppText>
              </View>
            ) : null}
            <Button title="Request Customer Confirmation" onPress={onRequest} disabled={waiting} />
          </View>
        </StickyFooter>
      }
    >
      <FadeInUp style={styles.section}>
        <AppText size={15} weight="bold" style={styles.whoTitle} accessibilityRole="header">
          Who delivers?
        </AppText>
        <View style={styles.whoRow} accessibilityRole="radiogroup">
          {deliverers.map(d => (
            <DelivererOption
              key={d.key}
              label={d.label}
              sub={d.sub}
              emoji={d.emoji}
              selected={by === d.key}
              disabled={waiting}
              onPress={() => setBy(d.key)}
            />
          ))}
        </View>
      </FadeInUp>

      <PaidCard amount={customerPaysOf(order)} paidAt={order.paidAt} />

      <FadeInUp index={2} style={[styles.section, styles.gap]}>
        <AppText size={15} weight="bold" style={styles.listTitle} accessibilityRole="header">
          Packing checklist
        </AppText>
        {checklist.map((label, i) => (
          <ChecklistItem key={label} label={label} checked={checked[i]} disabled={waiting} onToggle={() => toggle(i)} />
        ))}
      </FadeInUp>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  section: { backgroundColor: colors.surface },
  gap: { marginTop: s(8) },
  whoTitle: { paddingTop: s(14), paddingHorizontal: s(16), marginBottom: s(10) },
  whoRow: { flexDirection: 'row', gap: s(10), paddingHorizontal: s(16), paddingBottom: s(14) },
  listTitle: { paddingTop: s(14), paddingHorizontal: s(16), paddingBottom: s(4) },
  footer: { gap: s(10) },
  waiting: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: s(8) },
}));
