import { useState } from 'react';
import { Button, InfoBanner } from '../../components/common';
import { FadeInUp } from '../../components/animations';
import { GradientHeader, Screen, StickyFooter } from '../../components/layout';
import { useSnackbar } from '../../components/feedback';
import { deliveryChecklist, deliveryChecklistDefault } from '../../data/payments';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { useOrder, useOrders } from '../../store';
import { createStyles } from '../../theme';
import { formatINR } from '../../utils/format';
import { orderTotal } from '../../utils/orders';
import { DeliveredItemCard } from './components/DeliveredItemCard';
import { DeliveryChecklist } from './components/DeliveryChecklist';

/** Confirm receipt — nothing to pay here; the order was paid after measurements. */
export default function ConfirmDeliveryScreen({ navigation, route }: RootStackScreenProps<'ConfirmDelivery'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { confirmDelivery } = useOrders();
  const order = useOrder(route.params?.orderId);
  const [checked, setChecked] = useState(deliveryChecklistDefault);

  const toggle = (i: number) => setChecked(prev => prev.map((v, j) => (j === i ? !v : v)));

  const confirm = () => {
    if (!checked[0]) {
      showSnackbar({ message: 'Please confirm you received all items', type: 'error' });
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
      header={<GradientHeader title="Confirm delivery" subtitle={`Tailor marked #${order.id} as ready`} />}
      footer={
        <StickyFooter caption="Already paid" value={formatINR(orderTotal(order))}>
          <Button title="Confirm Delivery" onPress={confirm} />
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
        <InfoBanner tone="promo" icon="shieldCheck" message={`Paid ${order.paidOn ? `on ${order.paidOn}` : 'after measurements'} · nothing more to pay`} />
      </FadeInUp>
      <FadeInUp index={3} style={styles.gap}>
        <InfoBanner tone="peach" icon="info" message="Issue with fit? Free alteration within 7 days." />
      </FadeInUp>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  gap: { marginTop: s(8) },
}));
