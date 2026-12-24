import { useState } from 'react';
import { FadeInUp } from '../../components/animations';
import { PillButton } from '../../components/brand';
import { InfoBanner } from '../../components/common';
import { useSnackbar } from '../../components/feedback';
import { AppHeader, Screen, StickyFooter } from '../../components/layout';
import { deliveryChecklist, deliveryChecklistDefault } from '../../data/payments';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { useOrder, useOrders } from '../../store';
import { createStyles } from '../../theme';
import { formatINR } from '../../utils/format';
import { orderSplit, orderTotal } from '../../utils/orders';
import { DeliveredItemCard } from './components/DeliveredItemCard';
import { DeliveryChecklist } from './components/DeliveryChecklist';

/** Confirm receipt — once the balance is paid online, or handed over in cash to the delivery partner. */
export default function ConfirmDeliveryScreen({ navigation, route }: RootStackScreenProps<'ConfirmDelivery'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { confirmDelivery } = useOrders();
  const order = useOrder(route.params?.orderId);
  const [checked, setChecked] = useState(deliveryChecklistDefault);

  const balance = formatINR(orderSplit(order).balance);
  const cashBalance = order.balance?.method === 'cash' && !order.balance.paidOn;
  const toggle = (i: number) => setChecked(prev => prev.map((v, j) => (j === i ? !v : v)));

  const confirm = () => {
    if (!checked[0]) {
      showSnackbar({ message: 'Please confirm you received all items', type: 'error' });
      return;
    }
    if (order.status === 'outForDelivery' && !order.balance) {
      showSnackbar({ message: `Pay the ${balance} balance first — online or in cash to the delivery partner`, type: 'error' });
      navigation.navigate(Routes.Payment, { orderId: order.id });
      return;
    }
    if (!confirmDelivery(order.id)) {
      showSnackbar({ message: `#${order.id} isn’t out for delivery yet`, type: 'error' });
      return;
    }
    navigation.navigate(Routes.DeliveredRate, { orderId: order.id });
  };

  return (
    <Screen
      gutter
      contentStyle={styles.content}
      header={<AppHeader title="Confirm delivery" subtitle={`Order #${order.id} · ${order.item}`} />}
      footer={
        <StickyFooter caption={cashBalance ? 'Cash to pay now' : 'Total bill'} value={cashBalance ? balance : formatINR(orderTotal(order))}>
          <PillButton title="Confirm Delivery" fullWidth size="lg" icon="check" onPress={confirm} />
        </StickyFooter>
      }
    >
      <FadeInUp>
        <DeliveredItemCard image={order.image} title={order.item} subtitle={order.details} deliveredBy={order.deliveryAgent ?? 'our partner'} />
      </FadeInUp>
      <FadeInUp index={1} style={styles.gap}>
        <DeliveryChecklist title="Quick check before confirming" items={deliveryChecklist} checked={checked} onToggle={toggle} />
      </FadeInUp>
      <FadeInUp index={2} style={styles.gap}>
        <InfoBanner
          tone={cashBalance ? 'peach' : 'success'}
          icon={cashBalance ? 'wallet' : 'shieldCheck'}
          message={
            cashBalance
              ? `Hand ${balance} in cash to ${order.deliveryAgent ?? 'the delivery partner'}, then confirm`
              : `Advance paid${order.paidOn ? ` on ${order.paidOn}` : ''} · balance paid${order.balance?.paidWith ? ` with ${order.balance.paidWith}` : ''} · nothing more to pay`
          }
        />
      </FadeInUp>
      <FadeInUp index={3} style={styles.gapSm}>
        <InfoBanner tone="peach" icon="scissors" message="Issue with fit? Free alteration within 7 days." />
      </FadeInUp>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  content: { paddingTop: s(14) },
  gap: { marginTop: s(14) },
  gapSm: { marginTop: s(10) },
}));
