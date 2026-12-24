import { AppText, Button } from '../../components/common';
import { FadeInUp } from '../../components/animations';
import { ResponsiveContainer, Screen, StickyFooter } from '../../components/layout';
import { KeyValueRow, SuccessHero } from '../../components/work';
import { partner } from '../../data/partner';
import { COMMISSION_RATE } from '../../data/money';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { useOrder, useOrders } from '../../store';
import { colors, createStyles } from '../../theme';
import { formatINR } from '../../utils/format';
import { balanceOf, commissionOf, earningOf, orderValue, walletCreditOf } from '../../utils/orders';
import { ReviewCard } from './components/ReviewCard';

/** Order delivered (design 16): celebration hero, earning → wallet breakdown (minus a cash balance) and the customer's review. */
export default function OrderDeliveredScreen({ navigation, route }: RootStackScreenProps<'OrderDelivered'>) {
  const styles = useStyles();
  const { wallet } = useOrders();
  const order = useOrder(route.params.orderId);
  const firstName = order.customer.firstName;
  const bank = `${partner.bank.name.split(' ')[0]} ··${partner.bank.last4}`;
  const cash = order.balance?.method === 'cash';

  const goHome = () =>
    navigation.reset({ index: 0, routes: [{ name: Routes.MainTabs, params: { screen: Routes.Home } }] });

  return (
    <Screen
      constrain={false}
      footer={
        <StickyFooter>
          <Button title="Back to Home" onPress={goHome} />
        </StickyFooter>
      }
    >
      <SuccessHero
        gradient="partnerHero"
        title="Order delivered!"
        amount={`+${formatINR(walletCreditOf(order))}`}
        caption={order.deliveredAt ? `${firstName} confirmed · ${order.deliveredAt}` : `${firstName} confirmed`}
      />
      <ResponsiveContainer>
        <FadeInUp index={4} style={styles.breakdown}>
          <KeyValueRow label="Order value" value={formatINR(orderValue(order))} />
          <KeyValueRow
            label={`Platform commission (${Math.round(COMMISSION_RATE * 100)}%)`}
            value={`− ${formatINR(commissionOf(order))}`}
            valueColor="accentDark"
          />
          <KeyValueRow label="Your earning" value={formatINR(earningOf(order))} valueWeight="bold" />
          {cash ? <KeyValueRow label="Balance you collected in cash" value={`− ${formatINR(balanceOf(order))}`} valueColor="accentDark" /> : null}
          <KeyValueRow label="Added to your wallet" value={formatINR(walletCreditOf(order))} valueColor="success" valueWeight="bold" />
          <KeyValueRow
            label="Withdraw"
            value={`${Math.max(0, wallet.withdrawalsPerWeek - wallet.withdrawalsThisWeek)} of ${wallet.withdrawalsPerWeek} left this week · ${bank}`}
          />
        </FadeInUp>
        {order.review ? (
          <ReviewCard order={order} review={order.review} />
        ) : (
          <FadeInUp index={5} style={styles.noReview}>
            <AppText size={13.5} color="textMuted">
              {firstName} can rate your work in their app
            </AppText>
          </FadeInUp>
        )}
      </ResponsiveContainer>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  breakdown: { paddingVertical: s(6), paddingHorizontal: s(16), backgroundColor: colors.surface },
  noReview: { marginTop: s(8), paddingVertical: s(14), paddingHorizontal: s(16), backgroundColor: colors.surface },
}));
