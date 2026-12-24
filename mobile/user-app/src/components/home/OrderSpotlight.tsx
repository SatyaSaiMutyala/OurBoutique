import { View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { Routes } from '../../navigation/routes';
import type { RootStackParamList } from '../../navigation/types';
import { useOrders } from '../../store';
import { brand, colors, createStyles } from '../../theme';
import { formatINR } from '../../utils/format';
import { orderStage, paymentDue, pickSpotlightOrder } from '../../utils/orders';
import { FadeInUp } from '../animations';
import { AppText, GradientView, Icon, PressableScale } from '../common';

/**
 * Compact "your order" strip under the hero — only when the customer has to act or watch:
 * payment due after the home measurement, or out for delivery.
 */
export function OrderSpotlight() {
  const styles = useStyles();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { orders } = useOrders();
  const order = pickSpotlightOrder(orders);
  const stage = order && orderStage(order);
  if (!order || (stage !== 'paymentDue' && stage !== 'outForDelivery')) return null;

  const payment = paymentDue(order);
  const due = Boolean(payment);
  const title = payment
    ? payment.kind === 'advance'
      ? `#${order.id} measured · pay ${formatINR(payment.amount)} advance`
      : `#${order.id} out for delivery · pay ${formatINR(payment.amount)}`
    : `#${order.id} is out for delivery`;
  const action = due ? 'Pay' : 'Track';
  return (
    <FadeInUp index={1} style={styles.root}>
      <PressableScale
        accessibilityLabel={`${title}. ${action}`}
        onPress={() => navigation.navigate(due ? Routes.Payment : Routes.TrackOrder, { orderId: order.id })}
        style={styles.card}
      >
        <View style={styles.icon}>
          <Icon name={due ? 'wallet' : 'truck'} size={17} color={brand.plum} strokeWidth={1.9} />
        </View>
        <View style={styles.text}>
          <AppText size={11} color={brand.textMuted}>
            Your tailoring order
          </AppText>
          <AppText size={13} weight="semibold" color={brand.text} numberOfLines={1}>
            {title}
          </AppText>
        </View>
        <GradientView gradient="button" style={styles.pill}>
          <AppText size={12.5} weight="semibold" color="white">
            {action}
          </AppText>
          <Icon name="arrowRight" size={14} color="white" strokeWidth={2.2} />
        </GradientView>
      </PressableScale>
    </FadeInUp>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { marginTop: s(10) },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(10),
    paddingVertical: s(9),
    paddingRight: s(10),
    paddingLeft: s(12),
    borderRadius: s(14),
    backgroundColor: brand.pinkCard,
    borderWidth: 1,
    borderColor: '#F5C9DF',
  },
  icon: { width: s(32), height: s(32), borderRadius: s(16), backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, minWidth: 0 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: s(3), height: s(28), paddingHorizontal: s(12), borderRadius: 999 },
}));
