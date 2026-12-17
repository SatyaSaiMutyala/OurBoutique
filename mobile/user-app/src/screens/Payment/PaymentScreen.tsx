import { useState } from 'react';
import { View } from 'react-native';
import { AppText, InfoBanner } from '../../components/common';
import { FadeInUp } from '../../components/animations';
import { GradientHeader, Screen, StickyFooter } from '../../components/layout';
import { useSnackbar } from '../../components/feedback';
import { BillDetails, PayButton, PaymentMethodOption } from '../../components/orders';
import { billLines, paymentMethods } from '../../data/payments';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { useAccount, useOrder, useOrders } from '../../store';
import { colors, createStyles } from '../../theme';
import { formatINR } from '../../utils/format';
import { orderTotal } from '../../utils/orders';
import { PaymentHero, PaymentTitleRow } from './components/PaymentHeader';

/** Pay for stitching — reached only after the tailor has taken measurements (booking itself is free). */
export default function PaymentScreen({ navigation, route }: RootStackScreenProps<'Payment'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { payForOrder } = useOrders();
  const order = useOrder(route.params.orderId);
  const { defaultPaymentMethodId } = useAccount();
  const [methodIndex, setMethodIndex] = useState(() => Math.max(0, paymentMethods.findIndex(m => m.id === defaultPaymentMethodId)));
  const method = paymentMethods[methodIndex];
  const amount = formatINR(orderTotal(order));

  const goBack = () => navigation.canGoBack() && navigation.goBack();
  const pay = () => {
    if (!payForOrder(order.id)) {
      showSnackbar({ message: `#${order.id} has no payment due right now`, type: 'error' });
      return;
    }
    navigation.reset({
      index: 1,
      routes: [{ name: Routes.MainTabs }, { name: Routes.TrackOrder, params: { orderId: order.id } }],
    });
    showSnackbar({ message: `${amount} paid · stitching has started`, type: 'success' });
  };

  return (
    <Screen
      header={
        <GradientHeader decoration={false} fadeTitle={false} titleRow={<PaymentTitleRow onBack={goBack} />}>
          <PaymentHero
            avatar={order.boutiqueImage}
            payee={order.boutique}
            amount={amount}
            note={`Measurements done · Order #${order.id}`}
          />
        </GradientHeader>
      }
      footer={
        <StickyFooter>
          <PayButton title={`Pay ${amount} with ${method.shortName}`} onPress={pay} />
        </StickyFooter>
      }
    >
      <FadeInUp>
        <InfoBanner
          tone="promo"
          icon="ruler"
          message={`Measured by ${order.measurements?.takenBy ?? order.tailor.name} on ${order.measurements?.takenOn ?? order.visit.date}. Pay now to start stitching.`}
        />
      </FadeInUp>

      <FadeInUp index={1}>
        <BillDetails lines={billLines(order)} style={styles.band} />
      </FadeInUp>

      <FadeInUp index={2} style={styles.band}>
        <View style={styles.methodsTitle}>
          <AppText size={15} weight="bold">
            Pay using
          </AppText>
        </View>
        <View accessibilityRole="radiogroup">
          {paymentMethods.map((m, i) => (
            <PaymentMethodOption
              key={m.id}
              label={m.label}
              subtitle={m.subtitle}
              glyph={m.glyph}
              tint={m.tint}
              glyphColor={m.glyphColor}
              selected={i === methodIndex}
              onPress={() => setMethodIndex(i)}
            />
          ))}
        </View>
      </FadeInUp>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  band: { marginTop: s(8), backgroundColor: colors.surface },
  methodsTitle: { paddingTop: s(14), paddingHorizontal: s(16), paddingBottom: s(6) },
}));
